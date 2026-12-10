/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：AI 旅行助手接口（基础方向）：多轮对话 + 历史压缩，后端代理调用大模型，
        API Key 仅保存在服务端；会话与消息落库 MySQL（zxw_chat_session / zxw_chat_msg）
*/
const { zxwPool } = require('../config/zxw_db');

// 系统提示词：角色 + 任务 + 约束 + 输出格式
const zxwSystemPrompt =
  '你是"逸游旅行"App 内置的 AI 旅行助手"小逸"，性格热情、专业、简洁。' +
  '你的任务：1）为用户推荐目的地、规划行程、解答酒店/交通/美食等旅行问题；' +
  '2）行程规划时按"上午/下午/晚上"分时段输出，每天不超过 4 个景点，并给出交通建议；' +
  '3）回答控制在 300 字以内，重点内容可使用短横线列表；' +
  '4）不确定的信息（如实时票价、营业时间）要提醒用户以官方最新公告为准；' +
  '5）只回答与旅行相关的话题，其他话题礼貌拒答并引导回旅行场景。';

const zxwHasRealKey = () => process.env.LLM_API_KEY && !process.env.LLM_API_KEY.includes('填入');

// 调用大模型（非流式）
async function zxwCallLLM(messages, maxTokens) {
  const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.LLM_API_KEY
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct',
      messages, temperature: 0.7, max_tokens: maxTokens || 800, stream: false
    }),
    timeout: 30000
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error('HTTP ' + resp.status + '：' + errText.slice(0, 200));
  }
  const data = await resp.json();
  return data.choices[0].message.content;
}

// 未配置 API Key 时的离线演示回复，保证项目可随时演示
function zxwMockReply(messages) {
  const last = [...messages].reverse().find(m => m.role === 'user');
  const q = last ? last.content.slice(0, 40) : '旅行问题';
  return '【离线演示模式】未配置 LLM_API_KEY，以下为模拟回复。\n' +
    '关于"' + q + '"：\n' +
    '- 推荐先游览西湖断桥→白堤→雷峰塔，傍晚看雷峰夕照；\n' +
    '- 住宿可选择西湖畔的庭院式民宿，步行可达湖边；\n' +
    '- 美食推荐西湖醋鱼与龙井虾仁。\n' +
    '（在 backend/.env 中配置硅基流动 API Key 后即可获得真实大模型回复）';
}

// ===== 接口1：POST /api/ai/chat 多轮对话（会话与消息落库） =====
async function zxwChat(req, res) {
  try {
    const { messages, sessionId } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0 || !messages.every(m => m.role && m.content)) {
      return res.json({ code: 1001, msg: '参数错误：messages 不能为空', data: null });
    }
    // 会话落库：新建或复用
    let sid = parseInt(sessionId) || null;
    if (!sid) {
      const firstUser = messages.find(m => m.role === 'user');
      const title = firstUser ? firstUser.content.slice(0, 20) : '新对话';
      const [r] = await zxwPool.query(
        'INSERT INTO zxw_chat_session (zxw_user_id, zxw_title) VALUES (?, ?)',
        [req.body.userId || null, title]
      );
      sid = r.insertId;
    }
    // 保存本轮用户消息
    const lastUser = [...messages].reverse().find(m => m.role === 'user');
    await zxwPool.query('INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (?,?,?)', [sid, 'user', lastUser.content]);

    // 上下文压缩：超过 10 条时用摘要替代早期历史
    let history = messages.slice(0, -1);
    let summaryRow = null;
    const [rows] = await zxwPool.query('SELECT zxw_summary FROM zxw_chat_session WHERE zxw_id = ?', [sid]);
    summaryRow = rows[0] || null;
    if (history.length > 10 && summaryRow && summaryRow.zxw_summary) {
      history = [{ role: 'system', content: '此前对话摘要：' + summaryRow.zxw_summary }];
    }

    const fullMessages = [{ role: 'system', content: zxwSystemPrompt }, ...history, lastUser];
    console.log('发送给LLM的提示词：', JSON.stringify(fullMessages, null, 2));
    let reply, offline = false;
    if (!zxwHasRealKey()) {
      reply = zxwMockReply(messages);
      offline = true;
    } else {
      reply = await zxwCallLLM(fullMessages);
    }
    console.log('模型返回：', reply);
    // 保存助手回复
    await zxwPool.query('INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (?,?,?)', [sid, 'assistant', reply]);
    res.json({ code: 0, msg: 'ok', data: { reply, sessionId: sid, offline } });
  } catch (err) {
    console.error('大模型调用失败：', err.message);
    res.json({ code: 5001, msg: '大模型调用失败：' + err.message, data: null });
  }
}

// ===== 接口2：POST /api/ai/compress 历史压缩（摘要回写会话表） =====
async function zxwCompress(req, res) {
  try {
    const { messages, sessionId } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.json({ code: 1001, msg: '参数错误：messages 不能为空', data: null });
    }
    const compressPrompt = [
      { role: 'system', content: '你是对话摘要助手。请将给定的多轮旅行对话压缩为 100 字以内的第三人称摘要，保留目的地、日期、预算、偏好等关键信息，直接输出摘要正文。' },
      { role: 'user', content: '请压缩以下对话：\n' + messages.map(m => m.role + '：' + m.content).join('\n') }
    ];
    console.log('发送给LLM的压缩提示词：', JSON.stringify(compressPrompt, null, 2));
    let summary;
    if (!zxwHasRealKey()) {
      const q = messages.filter(m => m.role === 'user').map(m => m.content).join('；');
      summary = '【离线演示模式】用户此前咨询过：' + q.slice(0, 80);
    } else {
      summary = await zxwCallLLM(compressPrompt, 300);
    }
    console.log('模型返回：', summary);
    // 摘要写回会话表
    const sid = parseInt(sessionId);
    if (sid) await zxwPool.query('UPDATE zxw_chat_session SET zxw_summary = ? WHERE zxw_id = ?', [summary, sid]);
    res.json({ code: 0, msg: 'ok', data: { summary } });
  } catch (err) {
    console.error('压缩失败：', err.message);
    res.json({ code: 5001, msg: '压缩失败：' + err.message, data: null });
  }
}

// ===== 接口3：GET /api/ai/sessions 会话列表（含消息数） =====
async function zxwSessions(req, res) {
  try {
    const [rows] = await zxwPool.query(
      'SELECT s.zxw_id AS id, s.zxw_title AS title, s.zxw_summary AS summary, s.zxw_created_at AS createdAt, ' +
      '(SELECT COUNT(*) FROM zxw_chat_msg m WHERE m.zxw_session_id = s.zxw_id) AS msgCount ' +
      'FROM zxw_chat_session s ORDER BY s.zxw_id DESC LIMIT 50'
    );
    res.json({ code: 0, msg: 'ok', data: { list: rows } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ===== 接口4：GET /api/ai/messages?sessionId= 拉取某会话历史消息 =====
async function zxwSessionMessages(req, res) {
  try {
    const sid = parseInt(req.query.sessionId);
    if (!sid) return res.json({ code: 1001, msg: '参数错误：缺少 sessionId', data: null });
    const [rows] = await zxwPool.query(
      'SELECT zxw_role AS role, zxw_content AS content FROM zxw_chat_msg WHERE zxw_session_id = ? ORDER BY zxw_id',
      [sid]
    );
    res.json({ code: 0, msg: 'ok', data: { list: rows } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = { zxwChat, zxwCompress, zxwSessions, zxwSessionMessages };
