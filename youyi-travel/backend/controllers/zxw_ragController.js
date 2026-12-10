/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：RAG 知识库接口（方向二）：文件上传解析/切分/检索/问答（带引用来源），
        知识库文档持久化到 MySQL zxw_kb_doc 表；检索支持向量检索（降级关键词检索）
*/
const { zxwPool } = require('../config/zxw_db');

const zxwHasRealKey = () => process.env.LLM_API_KEY && !process.env.LLM_API_KEY.includes('填入');

// 文本切分：每段约 400 字，相邻段重叠 80 字
function zxwSplitText(text) {
  const chunks = [];
  const size = 400, overlap = 80;
  for (let i = 0; i < text.length; i += size - overlap) {
    const seg = text.slice(i, i + size).trim();
    if (seg.length > 10) chunks.push({ id: chunks.length, text: seg });
    if (i + size >= text.length) break;
  }
  return chunks;
}

// 关键词检索（离线降级方案）：字符二元组重叠计分
function zxwKeywordSearch(question, docs) {
  const grams = s => {
    const set = new Set();
    for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
    return set;
  };
  const qg = grams(question);
  const scored = [];
  docs.forEach(doc => doc.chunks.forEach(c => {
    let score = 0;
    qg.forEach(g => { if (c.text.includes(g)) score++; });
    scored.push({ doc, chunk: c, score: score / (qg.size || 1) });
  }));
  return scored.sort((a, b) => b.score - a.score).slice(0, 3);
}

// 向量检索：调用硅基流动 embeddings 接口，余弦相似度 Top-3
async function zxwVectorSearch(question, docs) {
  const allChunks = [];
  docs.forEach(doc => doc.chunks.forEach(c => allChunks.push({ doc, chunk: c })));
  const resp = await fetch(process.env.LLM_BASE_URL + '/embeddings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.LLM_API_KEY },
    body: JSON.stringify({
      model: process.env.EMBED_MODEL || 'BAAI/bge-m3',
      input: [question, ...allChunks.map(x => x.chunk.text)]
    })
  });
  if (!resp.ok) throw new Error('embeddings HTTP ' + resp.status);
  const data = await resp.json();
  const cos = (a, b) => {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
  };
  const qv = data.data[0].embedding;
  return allChunks
    .map((x, idx) => ({ doc: x.doc, chunk: x.chunk, score: cos(qv, data.data[idx + 1].embedding) }))
    .sort((a, b) => b.score - a.score).slice(0, 3);
}

// ===== 接口1：POST /api/rag/upload 上传知识库文件（前端读取文本后 POST JSON） =====
async function zxwUpload(req, res) {
  try {
    const { name, content } = req.body || {};
    if (!name || !content) return res.json({ code: 1001, msg: '参数错误：需要 name 与 content', data: null });
    if (content.length > 200000) return res.json({ code: 1002, msg: '文件过大：请上传 200KB 以内的文本', data: null });
    const chunks = zxwSplitText(String(content));
    if (chunks.length === 0) return res.json({ code: 1003, msg: '文件内容过短，无法切分', data: null });
    const filename = String(name).replace(/[\\/:*?"<>|]/g, '_');
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES (?,?,?)',
      [filename, content, JSON.stringify(chunks)]
    );
    console.log('[RAG] 上传文件：', filename, '切分为', chunks.length, '个片段');
    res.json({ code: 0, msg: 'ok', data: { id: result.insertId, name: filename, chunks: chunks.length, size: content.length } });
  } catch (err) {
    console.error('[RAG] 上传失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ===== 接口2：GET /api/rag/files 文件列表 =====
async function zxwFiles(req, res) {
  try {
    const [rows] = await zxwPool.query(
      'SELECT zxw_id AS id, zxw_filename AS name, zxw_created_at AS createdAt FROM zxw_kb_doc ORDER BY zxw_id DESC LIMIT 50'
    );
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ===== 接口3：DELETE /api/rag/files/:id 删除文件 =====
async function zxwDeleteFile(req, res) {
  try {
    const [result] = await zxwPool.query('DELETE FROM zxw_kb_doc WHERE zxw_id = ?', [parseInt(req.params.id)]);
    if (result.affectedRows === 0) return res.json({ code: 1004, msg: '文件不存在', data: null });
    res.json({ code: 0, msg: 'ok', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ===== 接口4：POST /api/rag/query 知识库问答（检索增强生成） =====
async function zxwQuery(req, res) {
  try {
    const { question } = req.body || {};
    if (!question || !question.trim()) return res.json({ code: 1001, msg: '参数错误：question 不能为空', data: null });
    // 从数据库加载全部文档
    const [docRows] = await zxwPool.query('SELECT zxw_id, zxw_filename, zxw_chunks FROM zxw_kb_doc ORDER BY zxw_id DESC LIMIT 20');
    const docs = docRows.map(r => ({
      name: r.zxw_filename,
      chunks: (() => { try { return JSON.parse(r.zxw_chunks || '[]'); } catch (e) { return []; } })()
    }));
    if (docs.length === 0) return res.json({ code: 2001, msg: '知识库为空，请先上传攻略文档', data: null });

    // 检索 Top-3 相关片段
    let hits;
    if (zxwHasRealKey()) {
      try { hits = await zxwVectorSearch(question, docs); }
      catch (e) { console.error('[RAG] 向量检索失败，降级关键词检索：', e.message); hits = zxwKeywordSearch(question, docs); }
    } else {
      hits = zxwKeywordSearch(question, docs);
    }
    console.log('[RAG] 检索命中：', hits.map(h => h.doc.name + '#片段' + h.chunk.id + '(' + h.score.toFixed(3) + ')').join('、'));

    const context = hits.map((h, i) => '【片段' + (i + 1) + '·来源:' + h.doc.name + '】\n' + h.chunk.text).join('\n---\n');
    const sources = hits.map(h => ({ file: h.doc.name, snippet: h.chunk.text.slice(0, 80), score: +h.score.toFixed(3) }));

    if (!zxwHasRealKey()) {
      // 离线演示：拼接检索片段作为回答
      const answer = '【离线演示模式】根据知识库检索到 ' + hits.length + ' 条相关内容：\n' +
        hits.map((h, i) => (i + 1) + '. [' + h.doc.name + '] ' + h.chunk.text.slice(0, 60) + '……').join('\n');
      console.log('[RAG] 模型返回：', answer);
      return res.json({ code: 0, msg: '离线演示', data: { answer, sources, offline: true } });
    }

    const messages = [
      { role: 'system', content: '你是逸游旅行知识库问答助手。仅根据下方提供的知识库片段回答问题，回答末尾用【片段N】标注引用来源；片段中没有的信息不要编造。' },
      { role: 'user', content: '知识库片段：\n' + context + '\n\n问题：' + question }
    ];
    console.log('发送给LLM的提示词：', JSON.stringify(messages, null, 2));
    const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.LLM_API_KEY },
      body: JSON.stringify({ model: process.env.LLM_MODEL, messages, temperature: 0.5, max_tokens: 500, stream: false }),
      timeout: 30000
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status + '：' + (await resp.text()).slice(0, 200));
    const data = await resp.json();
    const answer = data.choices[0].message.content;
    console.log('模型返回：', answer);
    res.json({ code: 0, msg: 'ok', data: { answer, sources, offline: false } });
  } catch (err) {
    console.error('[RAG] 查询失败：', err.message);
    res.json({ code: 5001, msg: '知识库问答失败：' + err.message, data: null });
  }
}

module.exports = { zxwUpload, zxwFiles, zxwDeleteFile, zxwQuery };
