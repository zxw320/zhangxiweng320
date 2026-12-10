/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：拍照识景点页脚本：图片转 base64 预览、调用识别接口、渲染结构化结果
*/
var zxwImageBase64 = '';
var zxwZone = document.getElementById('zxwVisionZone');
var zxwInput = document.getElementById('zxwVisionInput');

zxwZone.addEventListener('click', function () { zxwInput.click(); });
zxwZone.addEventListener('dragover', function (e) { e.preventDefault(); this.classList.add('zxw-drag'); });
zxwZone.addEventListener('dragleave', function () { this.classList.remove('zxw-drag'); });
zxwZone.addEventListener('drop', function (e) {
  e.preventDefault();
  this.classList.remove('zxw-drag');
  if (e.dataTransfer.files.length > 0) zxwHandleImage(e.dataTransfer.files[0]);
});
zxwInput.addEventListener('change', function () {
  if (this.files.length > 0) zxwHandleImage(this.files[0]);
  this.value = '';
});

// ===== 读取图片并压缩转 base64 =====
function zxwHandleImage(file) {
  console.log('选择图片：', file.name, Math.round(file.size / 1024) + 'KB');
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { alert('仅支持 jpg / png / webp 格式'); return; }
  if (file.size > 4 * 1024 * 1024) { alert('图片过大：请上传 4MB 以内图片'); return; }

  var reader = new FileReader();
  reader.onload = function () {
    var dataUrl = reader.result;
    // 大图先等比压缩到最长边 1280 再转 base64，减小请求体积
    var img = new Image();
    img.onload = function () {
      var maxSide = 1280;
      var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      if (scale < 1 || dataUrl.length > 4 * 1024 * 1024) {
        var canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        console.log('图片已压缩：', canvas.width + 'x' + canvas.height, Math.round(dataUrl.length / 1024) + 'KB');
      }
      zxwImageBase64 = dataUrl;
      var preview = document.getElementById('zxwVisionPreview');
      preview.src = dataUrl;
      preview.style.display = '';
      document.getElementById('zxwVisionBtn').disabled = false;
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
}

// ===== 调用识别接口 =====
function zxwRecognizeImage() {
  if (!zxwImageBase64) { alert('请先选择图片'); return; }
  var btn = document.getElementById('zxwVisionBtn');
  btn.disabled = true;
  btn.textContent = '识别中…';
  document.getElementById('zxwVisionResult').innerHTML = '';

  zxwRequest('/api/vision/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64: zxwImageBase64 })
  }).then(function (result) {
    console.log('识别结果：', result);
    btn.disabled = false;
    btn.textContent = '开始识别';
    if (!result || result.code !== 0) {
      document.getElementById('zxwVisionResult').innerHTML =
        '<div class="zxw-result-card"><p style="color:#c93030">' + ((result && result.msg) || '识别失败') + '</p></div>';
      return;
    }
    var d = result.data;
    var tips = (d.tips || []).map(function (t) { return '<li>' + zxwEscape(t) + '</li>'; }).join('');
    document.getElementById('zxwVisionResult').innerHTML =
      '<div class="zxw-result-card">' +
      '<h3>' + zxwEscape(d.landmark) + ' ' + (d.offline ? '<span class="zxw-tag" style="background:#fff3e8;color:#c7893b">离线演示</span>' : '') + '</h3>' +
      '<div class="zxw-kv"><b>所在地区</b><span>' + zxwEscape(d.city) + '</span></div>' +
      '<div class="zxw-kv"><b>识别置信度</b><span>' + d.confidence + '</span></div>' +
      '<div class="zxw-kv"><b>景点介绍</b><span>' + zxwEscape(d.description) + '</span></div>' +
      '<div class="zxw-kv" style="align-items:flex-start"><b>旅行建议</b><ul style="padding-left:18px;list-style:disc;font-size:13px">' + tips + '</ul></div>' +
      '</div>';
  });
}

zxwRenderHeaderUser();
