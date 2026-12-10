/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：旅行照片景点识别接口（自选题：视觉大模型图像识别）
        上传旅行照片 → 视觉大模型识别景点 → 返回结构化结果 + 旅游建议
        仅支持 jpg/png/webp、≤4MB；一次识别一张
*/
const zxwHasRealKey = () => process.env.LLM_API_KEY && !process.env.LLM_API_KEY.includes('填入');

async function zxwRecognize(req, res) {
  try {
    const { imageBase64 } = req.body || {};
    // 输入校验：data URL 格式
    if (!imageBase64 || !/^data:image\/(jpeg|png|webp);base64,/.test(imageBase64)) {
      return res.json({ code: 1001, msg: '参数错误：需要 jpg/png/webp 格式的 base64 图片', data: null });
    }
    if (imageBase64.length > 5.5 * 1024 * 1024) {
      return res.json({ code: 1002, msg: '图片过大：请上传 4MB 以内图片', data: null });
    }

    if (!zxwHasRealKey()) {
      // 离线演示：返回固定示例结果
      const mock = {
        landmark: '西湖·断桥（示例·离线演示）',
        city: '浙江·杭州',
        confidence: 0.62,
        description: '断桥残雪是西湖十景之一，白娘子与许仙相会的传说更令其闻名遐迩。冬日雪后桥面若隐若现，美不胜收。',
        tips: ['最佳游览时间为清晨或傍晚，光线柔和适合拍照', '可沿白堤步行至平湖秋月，一路皆是风景', '周边美食推荐西湖醋鱼与龙井虾仁']
      };
      console.log('[Vision] 离线演示返回：', JSON.stringify(mock, null, 2));
      return res.json({ code: 0, msg: '离线演示', data: { ...mock, offline: true } });
    }

    const messages = [
      {
        role: 'system',
        content: '你是旅游景点识别助手。识别用户上传照片中的景点，严格只输出如下 JSON（不要其他文字、不要 markdown 代码块）：{"landmark":"景点名","city":"所在省市","confidence":0~1小数,"description":"80字以内的景点介绍","tips":["3条简短实用建议"]}'
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: '请识别这张旅行照片中的景点并按结构输出。' },
          { type: 'image_url', image_url: { url: imageBase64 } }
        ]
      }
    ];
    console.log('发送给LLM的提示词：[vision] 系统提示词 + 1张图片（' + Math.round(imageBase64.length / 1024) + 'KB）');
    const resp = await fetch(process.env.LLM_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.LLM_API_KEY },
      body: JSON.stringify({
        model: process.env.VISION_MODEL || 'Pro/Qwen/Qwen2.5-VL-7B-Instruct',
        messages, temperature: 0.3, max_tokens: 400, stream: false
      }),
      timeout: 60000
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status + '：' + (await resp.text()).slice(0, 200));
    const data = await resp.json();
    const raw = data.choices[0].message.content;
    console.log('模型返回：', raw);
    const m = raw.match(/\{[\s\S]*\}/);
    const obj = m ? JSON.parse(m[0]) : null;
    if (!obj || !obj.landmark) throw new Error('返回 JSON 解析失败');
    res.json({ code: 0, msg: 'ok', data: { ...obj, offline: false } });
  } catch (err) {
    console.error('[Vision] 识别失败：', err.message);
    res.json({ code: 5001, msg: '识别失败：' + err.message, data: null });
  }
}

module.exports = { zxwRecognize };
