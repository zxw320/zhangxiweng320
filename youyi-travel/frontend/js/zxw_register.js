/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-10 | 大模型：GLM-5.3-Flash
  说明：注册页脚本：前端校验（演示模式自动跳过）+ 调用注册接口（后端 md5+salt 加密存储）
*/
var zxwCaptchaId = '';
var zxwDemoMode = false;

function zxwLoadCaptcha() {
  zxwRequest('/api/user/captcha').then(function (result) {
    if (!result || result.code !== 0) {
      console.error('验证码加载失败：', result);
      // 演示模式回退：验证码接口不可用时隐藏验证码行，任意输入即可注册
      zxwDemoMode = true;
      var field = document.getElementById('zxwCaptchaField');
      if (field) field.style.display = 'none';
      console.log('验证码不可用，已切换演示注册：任意输入即可注册');
      return;
    }
    if (result.data && result.data.demo) {
      // 演示模式：隐藏验证码输入框，任意输入即可注册
      zxwDemoMode = true;
      var field = document.getElementById('zxwCaptchaField');
      if (field) field.style.display = 'none';
      console.log('当前为演示模式：任意输入即可注册');
      return;
    }
    zxwCaptchaId = result.data.captchaId;
    document.getElementById('zxwCaptchaImg').src =
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(result.data.svg);
    console.log('验证码已刷新，captchaId=', zxwCaptchaId);
  });
}

function zxwShowAlert(msg, ok) {
  var el = document.getElementById('zxwRegisterAlert');
  el.textContent = msg;
  el.className = 'zxw-alert ' + (ok ? 'zxw-ok' : 'zxw-err');
}

function zxwDoRegister() {
  var username = document.getElementById('zxwUsername').value.trim();
  var nickname = document.getElementById('zxwNickname').value.trim();
  var password = document.getElementById('zxwPassword').value;
  var password2 = document.getElementById('zxwPassword2').value;
  var captchaText = document.getElementById('zxwCaptchaText').value.trim();

  if (zxwDemoMode) {
    // 演示模式：仅要求用户名非空，其余任意
    if (!username) { zxwShowAlert('请输入用户名', false); return; }
  } else {
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) { zxwShowAlert('用户名需为 3~20 位字母数字下划线', false); return; }
    if (password.length < 6) { zxwShowAlert('密码至少 6 位', false); return; }
    if (password !== password2) { zxwShowAlert('两次输入的密码不一致', false); return; }
    if (!captchaText) { zxwShowAlert('请输入图形验证码', false); return; }
  }

  var btn = document.getElementById('zxwRegisterBtn');
  btn.disabled = true;
  btn.textContent = '注册中…';

  zxwRequest('/api/user/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password, nickname: nickname, captchaId: zxwCaptchaId, captchaText: captchaText })
  }).then(function (result) {
    btn.disabled = false;
    btn.textContent = '注 册';
    console.log('注册结果：', result);
    if (result && result.code === 0) {
      zxwShowAlert('注册成功！即将跳转登录页…', true);
      setTimeout(function () { location.href = 'login.html'; }, 1000);
    } else {
      zxwShowAlert((result && result.msg) || '注册失败', false);
      zxwLoadCaptcha();
    }
  });
}

zxwLoadCaptcha();
zxwRenderHeaderUser();
