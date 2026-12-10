/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：评论结构化分析接口（方向三 Harness Engineering）
        自然语言旅游评论 → 结构化 JSON：先设计 JSON 结构 → 提示词与少样本示例 → 解析/校验/重试/兜底
*/
// ===== 第一步：先设计返回的 JSON 结构 =====
// {
//   "sentiment":   "positive" | "neutral" | "negative",   // 情感极性
//   "confidence":  0.93,                                  // 置信度 0~1
//   "aspects":     ["交通", "住宿"],                       // 涉及的评论维度
//   "entities":    [{ "name": "星海广场", "type": "attraction" }], // 实体
//   "summary":     "位置好但隔音差",                        // 一句话摘要
//   "need_review": false                                   // 低置信度时标记人工复核
// }

const zxwEntityTypes = ['attraction', 'hotel', 'food', 'brand', 'city', 'transport'];
const zxwAspects = ['交通', '位置', '住宿', '服务', '卫生', '餐饮', '价格', '景观', '设施', '行程'];

const zxwHasRealKey = () => process.env.LLM_API_KEY && !process.env.LLM_API_KEY.includes('填入');

// ===== 第二步：系统提示词 + 少样本示例（few-shot） =====
function zxwBuildMessages(comment) {
  return [
    {
      role: 'system',
      content:
        '你是旅游评论结构化分析引擎。对输入的单条中文旅游评论输出严格 JSON（不要输出任何其他文字、不要用 markdown 代码块），结构如下：\n' +
        '{"sentiment":"positive|neutral|negative","confidence":0~1小数,"aspects":["交通","位置","住宿","服务","卫生","餐饮","价格","景观","设施","行程"中的0到多个],"entities":[{"name":"实体名","type":"attraction|hotel|food|brand|city|transport"}],"summary":"不超过15字的一句话摘要","need_review":布尔}\n' +
        '规则：confidence<0.6 时 need_review=true；实体为评论中出现的具体地名/店名/品牌；aspect 只能从给定枚举中选择；\n' +
        '示例1：输入"酒店位置绝佳，出门就是西湖，但房间隔音太差，隔壁说话听得一清二楚"\n' +
        '输出：{"sentiment":"neutral","confidence":0.88,"aspects":["位置","住宿","设施"],"entities":[{"name":"西湖","type":"attraction"}],"summary":"位置佳但隔音差","need_review":false}\n' +
        '示例2：输入"司机师傅全程很贴心，行程安排合理不赶时间，点赞！"\n' +
        '输出：{"sentiment":"positive","confidence":0.95,"aspects":["交通","行程","服务"],"entities":[],"summary":"包车服务贴心行程合理","need_review":false}'
    },
    { role: 'user', content: '输入：' + comment }
  ];
}

// ===== 第三步：解析 + 字段/类型校验 + 失败重试 + 兜底 =====
function zxwValidate(obj) {
  if (typeof obj !== 'object' || obj === null) return false;
  if (!['positive', 'neutral', 'negative'].includes(obj.sentiment)) return false;
  if (typeof obj.confidence !== 'number' || obj.confidence < 0 || obj.confidence > 1) return false;
  if (!Array.isArray(obj.aspects) || obj.aspects.some(a => !zxwAspects.includes(a))) return false;
  if (!Array.isArray(obj.entities) || obj.entities.some(e => !e.name || !zxwEntityTypes.includes(e.type))) return false;
  if (typeof obj.summary !== 'string' || !obj.summary) return false;
  if (typeof obj.need_review !== 'boolean') return false;
  return true;
}

function zxwParseLLMJson(text) {
  // 容错：剥掉可能的 markdown 代码块包裹，截取第一个 JSON 对象
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('返回内容中未找到 JSON');
  return JSON.parse(m[0]);
}

async function zxwAnalyzeOne(comment) {
  const messages = zxwBuildMessages(comment);
  console.log('发送给LLM的提示词：', JSON.stringify(messages, null, 2));

  if (!zxwHasRealKey()) {
    // 离线演示：基于规则的模拟分析
    const neg = ['差', '吵', '脏', '慢', '贵', '失望', '投诉', '坑'].filter(w => comment.includes(w));
    const pos = ['好', '棒', '赞', '美', '贴心', '满意', '推荐', '舒服'].filter(w => comment.includes(w));
    const sentiment = neg.length > pos.length ? 'negative' : pos.length > 0 ? 'positive' : 'neutral';
    const aspects = zxwAspects.filter(a => comment.includes(a));
    const result = {
      sentiment, confidence: 0.5, aspects: aspects.length ? aspects : ['行程'],
      entities: [], summary: comment.slice(0, 15), need_review: true
    };
    console.log('模型返回：', JSON.stringify(result));
    return { ...result, offline: true };
  }

  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.LLM_API_KEY },
        body: JSON.stringify({
          model: process.env.LLM_MODEL,
          messages: attempt === 1 ? messages : [...messages, { role: 'user', content: '上一次输出未通过校验，请严格只输出符合结构的 JSON，不要任何多余文字。' }],
          temperature: 0.2, max_tokens: 300, stream: false
        }),
        timeout: 30000
      });
      const data = await resp.json();
      const raw = data.choices[0].message.content;
      console.log('模型返回（第' + attempt + '次）：', raw);
      const obj = zxwParseLLMJson(raw);
      if (!zxwValidate(obj)) throw new Error('字段或类型校验未通过');
      if (obj.confidence < 0.6) obj.need_review = true; // 双保险
      return { ...obj, offline: false };
    } catch (e) {
      lastErr = e;
      console.error('第' + attempt + '次解析/校验失败：', e.message);
    }
  }
  // 兜底：标记人工复核
  return { sentiment: 'neutral', confidence: 0, aspects: [], entities: [], summary: '解析失败，需人工复核', need_review: true, parse_error: lastErr.message, offline: false };
}

// POST /api/harness/analyze 批量评论分析
async function zxwAnalyze(req, res) {
  try {
    const { comments } = req.body || {};
    if (!Array.isArray(comments) || comments.length === 0 || comments.some(c => !c || !String(c).trim())) {
      return res.json({ code: 1001, msg: '参数错误：comments 不能为空', data: null });
    }
    if (comments.length > 20) return res.json({ code: 1002, msg: '每次最多分析 20 条评论', data: null });
    const results = [];
    for (const c of comments) results.push(await zxwAnalyzeOne(String(c).trim()));
    res.json({ code: 0, msg: 'ok', data: { results } });
  } catch (err) {
    console.error('分析失败：', err.message);
    res.json({ code: 5001, msg: '分析失败：' + err.message, data: null });
  }
}

module.exports = { zxwAnalyze };
