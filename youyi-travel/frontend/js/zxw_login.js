/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-10 | 大模型：GLM-5.3-Flash
  说明：登录页脚本：加载图形验证码（演示模式自动隐藏验证码）、登录、登录态保持（token 存 localStorage）
*/
var zxwCaptchaId = '';
var zxwDemoMode = false;

function zxwLoadCaptcha() {
  zxwRequest('/api/user/captcha').then(function (result) {
    if (!result || result.code !== 0) {
      console.error('验证码加载失败：', result);
      // 演示模式回退：验证码接口不可用时隐藏验证码行，任意用户名密码均可登录
      zxwDemoMode = true;
      var field = document.getElementById('zxwCaptchaField');
      if (field) field.style.display = 'none';
      console.log('验证码不可用，已切换演示登录：任意输入即可登录');
      return;
    }
    if (result.data && result.data.demo) {
      // 演示模式：隐藏验证码输入框，任意用户名密码均可登录
      zxwDemoMode = true;
      var field = document.getElementById('zxwCaptchaField');
      if (field) field.style.display = 'none';
      var tip = document.querySelector('.zxw-form-tip');
      if (tip) tip.textContent = '演示模式：任意用户名和密码均可登录';
      console.log('当前为演示模式：任意输入即可登录');
      return;
    }
    zxwCaptchaId = result.data.captchaId;
    document.getElementById('zxwCaptchaImg').src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(result.data.svg);
    console.log('验证码已刷新，captchaId=', zxwCaptchaId);
  });
}

function zxwShowAlert(id, msg, ok) {
  var el = document.getElementById(id);
  el.textContent = msg;
  el.className = 'zxw-alert ' + (ok ? 'zxw-ok' : 'zxw-err');
}

function zxwDoLogin() {
  var username = document.getElementById('zxwUsername').value.trim();
  var password = document.getElementById('zxwPassword').value;
  var captchaText = document.getElementById('zxwCaptchaText').value.trim();
  if (!username) { zxwShowAlert('zxwLoginAlert', '请输入用户名', false); return; }
  if (!zxwDemoMode) {
    if (!password) { zxwShowAlert('zxwLoginAlert', '请输入密码', false); return; }
    if (!captchaText) { zxwShowAlert('zxwLoginAlert', '请输入图形验证码', false); return; }
  }

  var btn = document.getElementById('zxwLoginBtn');
  btn.disabled = true;
  btn.textContent = '登录中…';

  zxwRequest('/api/user/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password, captchaId: zxwCaptchaId, captchaText: captchaText })
  }).then(function (result) {
    btn.disabled = false;
    btn.textContent = '登 录';
    console.log('登录结果：', result);
    if (result && result.code === 0) {
      // 登录态保持：保存 token 与用户信息
      zxwSaveLogin(result.data);
      zxwShowAlert('zxwLoginAlert', '登录成功，正在跳转…', true);
      setTimeout(function () { location.href = 'index.html'; }, 800);
    } else {
      zxwShowAlert('zxwLoginAlert', (result && result.msg) || '登录失败', false);
      zxwLoadCaptcha(); // 刷新验证码
    }
  });
}

zxwLoadCaptcha();
zxwRenderHeaderUser();
console.log('登录页初始化完成，当前登录态：', zxwGetUser());
