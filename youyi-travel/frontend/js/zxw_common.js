/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-10 | 大模型：GLM-5.3-Flash
  说明：全局公共脚本（原生 JavaScript，禁止使用第三方库）
        支持 file:// 直接打开页面：接口与图片资源自动回退到 http://localhost:8320
*/

// API 基础地址：页面以 file:// 直接打开时，相对 /api 请求无法到达后端，自动补全为本地服务器地址
var zxwApiBase = (location.protocol === 'file:') ? 'http://localhost:8320' : '';

// 资源地址补全：把 /images/... 等服务器绝对路径补全为完整地址（file:// 场景）
function zxwResUrl(path) {
  if (!path) return path;
  if (zxwApiBase && String(path).charAt(0) === '/') return zxwApiBase + path;
  return path;
}

// 统一的请求封装：服务器返回的数据和错误信息输出到浏览器控制台
function zxwRequest(url, options) {
  if (zxwApiBase && String(url).charAt(0) === '/') url = zxwApiBase + url;
  return fetch(url, options)
    .then(function (response) {
      return response.json();
    })
    .then(function (result) {
      // 输出服务器返回的数据到控制台
      console.log('服务器返回数据：', result);
      return result;
    })
    .catch(function (error) {
      // 输出错误信息到控制台
      console.error('请求出错：', error);
      return null;
    });
}

// ===== 登录态管理：token 存 localStorage（登录态保持） =====
function zxwSaveLogin(data) {
  localStorage.setItem('zxw_token', data.token);
  localStorage.setItem('zxw_user', JSON.stringify(data));
}

function zxwGetToken() {
  return localStorage.getItem('zxw_token') || '';
}

function zxwGetUser() {
  try {
    return JSON.parse(localStorage.getItem('zxw_user') || 'null');
  } catch (e) {
    return null;
  }
}

function zxwClearLogin() {
  localStorage.removeItem('zxw_token');
  localStorage.removeItem('zxw_user');
}

// 带登录态的请求封装：自动携带 Authorization 头
function zxwAuthRequest(url, options) {
  options = options || {};
  options.headers = Object.assign({}, options.headers || {}, {
    'Authorization': 'Bearer ' + zxwGetToken()
  });
  return zxwRequest(url, options).then(function (result) {
    // 未登录/登录过期时统一提示并清理本地登录态
    if (result && result.code === 401) {
      console.warn('登录态失效：', result.msg);
      zxwClearLogin();
      alert(result.msg + '，请先登录');
      location.href = 'login.html';
    }
    return result;
  });
}

// 页面顶栏用户区域渲染（各页面共用）
function zxwRenderHeaderUser() {
  var box = document.getElementById('zxwHeaderUser');
  if (!box) return;
  var user = zxwGetUser();
  if (user && zxwGetToken()) {
    box.innerHTML =
      '<a class="zxw-user-chip" href="profile.html">' +
      '<img src="' + zxwResUrl(user.avatar) + '" alt="头像" class="zxw-user-avatar">' +
      '<span>' + user.nickname + '</span></a>';
  } else {
    box.innerHTML =
      '<a class="zxw-btn zxw-btn-ghost" href="login.html">登录</a>' +
      '<a class="zxw-btn" href="register.html">注册</a>';
  }
}

// 退出登录（供各页面调用）
function zxwDoLogout() {
  zxwRequest('/api/user/logout', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + zxwGetToken() }
  }).then(function () {
    zxwClearLogin();
    location.href = 'index.html';
  });
}

// HTML 转义，防止注入
function zxwEscape(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 简易 Markdown 渲染（列表/加粗/换行），用于 AI 回复展示
function zxwRenderMarkdown(text) {
  var esc = zxwEscape(text);
  esc = esc
    .replace(/^[-*] (.+)$/gm, '<li>$1</li>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  // 把连续的 li 包进 ul
  if (esc.indexOf('<li>') !== -1) {
    esc = esc.replace(/(?:<br>)?<li>/g, '<li>').replace(/(<li>[\s\S]*<\/li>)/, '<ul>$1</ul>');
  }
  return esc;
}
