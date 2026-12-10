/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：RAG 页脚本：文件读取上传、文档列表、检索问答（渲染回答与引用来源）
*/
var zxwZone = document.getElementById('zxwUploadZone');
var zxwFileInput = document.getElementById('zxwFileInput');

// ===== 点击 / 拖拽上传 =====
zxwZone.addEventListener('click', function () { zxwFileInput.click(); });
zxwZone.addEventListener('dragover', function (e) { e.preventDefault(); this.classList.add('zxw-drag'); });
zxwZone.addEventListener('dragleave', function () { this.classList.remove('zxw-drag'); });
zxwZone.addEventListener('drop', function (e) {
  e.preventDefault();
  this.classList.remove('zxw-drag');
  if (e.dataTransfer.files.length > 0) zxwHandleFile(e.dataTransfer.files[0]);
});
zxwFileInput.addEventListener('change', function () {
  if (this.files.length > 0) zxwHandleFile(this.files[0]);
  this.value = '';
});

// ===== 读取文件内容并上传（前端 FileReader 解析文本） =====
function zxwHandleFile(file) {
  console.log('选择文件：', file.name, file.size, 'bytes');
  if (file.size > 200 * 1024) { alert('文件过大：请上传 200KB 以内的文本文件'); return; }
  var reader = new FileReader();
  reader.onload = function () {
    var content = reader.result;
    console.log('文件内容前 100 字：', String(content).slice(0, 100));
    zxwRequest('/api/rag/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: file.name, content: content })
    }).then(function (result) {
      console.log('上传结果：', result);
      if (result && result.code === 0) {
        alert('上传成功：切分为 ' + result.data.chunks + ' 个知识片段');
        zxwLoadFiles();
      } else {
        alert('上传失败：' + ((result && result.msg) || '网络错误'));
      }
    });
  };
  reader.readAsText(file);
}

// ===== 文档列表 =====
function zxwLoadFiles() {
  zxwRequest('/api/rag/files').then(function (result) {
    if (!result || result.code !== 0) return;
    var list = result.data;
    document.getElementById('zxwFileCount').textContent = list.length;
    document.getElementById('zxwFileList').innerHTML = list.map(function (f) {
      return '<div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #eef1f6;font-size:13px">' +
        '<span class="zxw-iconfont zxw-icon-footprint" style="color:#2f7ff2"></span>' +
        '<span style="flex:1">' + zxwEscape(f.name) + '</span>' +
        '<span style="color:#9aa7b8;font-size:12px">' + (f.createdAt || '').slice(0, 10) + '</span>' +
        '<button class="zxw-btn zxw-btn-danger zxw-btn-sm" onclick="zxwDeleteFile(' + f.id + ')">删除</button>' +
        '</div>';
    }).join('') || '<p style="color:#9aa7b8;font-size:13px">知识库为空，先上传一篇攻略文档吧</p>';
  });
}

function zxwDeleteFile(id) {
  if (!confirm('确定删除该文档？')) return;
  zxwRequest('/api/rag/files/' + id, { method: 'DELETE' }).then(function (result) {
    console.log('删除文档：', result);
    if (result && result.code === 0) zxwLoadFiles();
  });
}

// ===== 检索问答 =====
function zxwRagQuery() {
  var q = document.getElementById('zxwRagQuestion').value.trim();
  if (!q) { alert('请输入问题'); return; }
  var btn = document.getElementById('zxwRagBtn');
  btn.disabled = true;
  btn.textContent = '检索中…';
  document.getElementById('zxwRagResult').innerHTML = '';

  zxwRequest('/api/rag/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: q })
  }).then(function (result) {
    console.log('RAG 问答：', result);
    btn.disabled = false;
    btn.textContent = '提 问';
    if (!result || result.code !== 0) {
      document.getElementById('zxwRagResult').innerHTML =
        '<div class="zxw-result-card"><p style="color:#c93030">' + ((result && result.msg) || '网络错误') + '</p></div>';
      return;
    }
    var d = result.data;
    var sourcesHtml = d.sources.map(function (s, i) {
      return '<div style="margin:6px 0"><b>【片段' + (i + 1) + '】' + zxwEscape(s.file) + '</b>' +
        '（相关度 ' + s.score + '）<br>' + zxwEscape(s.snippet) + '…</div>';
    }).join('');
    document.getElementById('zxwRagResult').innerHTML =
      '<div class="zxw-result-card">' +
      '<h3>回答 ' + (d.offline ? '<span class="zxw-tag" style="background:#fff3e8;color:#c7893b">离线演示</span>' : '') + '</h3>' +
      '<p style="font-size:14px;margin-top:6px">' + zxwRenderMarkdown(d.answer) + '</p>' +
      '<div class="zxw-source-box"><b>引用来源（Top-3 检索片段）</b>' + sourcesHtml + '</div>' +
      '</div>';
  });
}

zxwLoadFiles();
zxwRenderHeaderUser();
