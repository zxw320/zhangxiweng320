/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：评论结构化页脚本：批量提交评论，渲染结构化结果（含 JSON 原文与人工复核标记）
*/
function zxwSentimentLabel(s) {
  if (s === 'positive') return '<span style="color:#1c8b55">正面 😊</span>';
  if (s === 'negative') return '<span style="color:#c93030">负面 😠</span>';
  return '<span style="color:#c7893b">中性 😐</span>';
}

function zxwAnalyzeComments() {
  var raw = document.getElementById('zxwCommentsInput').value;
  var comments = raw.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  if (comments.length === 0) { alert('请至少输入一条评论'); return; }
  if (comments.length > 20) { alert('每次最多分析 20 条评论'); return; }

  var btn = document.getElementById('zxwAnalyzeBtn');
  btn.disabled = true;
  btn.textContent = '分析中…';
  console.log('提交评论分析：', comments);
  document.getElementById('zxwAnalyzeResult').innerHTML = '';

  zxwRequest('/api/harness/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ comments: comments })
  }).then(function (result) {
    console.log('分析结果：', result);
    btn.disabled = false;
    btn.textContent = '开始分析';
    if (!result || result.code !== 0) {
      document.getElementById('zxwAnalyzeResult').innerHTML =
        '<div class="zxw-result-card"><p style="color:#c93030">' + ((result && result.msg) || '网络错误') + '</p></div>';
      return;
    }
    var html = '';
    result.data.results.forEach(function (r, i) {
      html += '<div class="zxw-result-card" style="margin-top:14px">' +
        '<h3>评论 ' + (i + 1) + '：' + zxwSentimentLabel(r.sentiment) +
        (r.need_review ? ' <span class="zxw-tag" style="background:#fdecec;color:#c93030">需人工复核</span>' : '') +
        (r.offline ? ' <span class="zxw-tag" style="background:#fff3e8;color:#c7893b">离线演示</span>' : '') +
        '</h3>' +
        '<div class="zxw-kv"><b>置信度</b><span>' + r.confidence + '</span></div>' +
        '<div class="zxw-kv"><b>涉及维度</b><span>' + (r.aspects.length ? zxwEscape(r.aspects.join('、')) : '-') + '</span></div>' +
        '<div class="zxw-kv"><b>识别实体</b><span>' + (r.entities.length ? r.entities.map(function (e) { return zxwEscape(e.name) + '(' + e.type + ')'; }).join('、') : '无') + '</span></div>' +
        '<div class="zxw-kv"><b>一句话摘要</b><span>' + zxwEscape(r.summary) + '</span></div>' +
        '<pre style="margin-top:10px;background:#f6f8fb;border-radius:8px;padding:12px;font-size:12px;overflow-x:auto">' + zxwEscape(JSON.stringify(r, null, 2)) + '</pre>' +
        '</div>';
    });
    document.getElementById('zxwAnalyzeResult').innerHTML = html;
  });
}

zxwRenderHeaderUser();
