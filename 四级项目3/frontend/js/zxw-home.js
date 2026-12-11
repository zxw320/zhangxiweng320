// ============================================================
// 首页/聊天视图切换（浮球展开聊天，返回箭头回到首页）
// 姓名：张曦文 | 学号：24002120320 | 2026-12-08 | Kimi-K3
// ============================================================

// 切换视图：home 或 chat
function zxw_switchView(name) {
  var home = document.getElementById('zxw_view_home');
  var chat = document.getElementById('zxw_view_chat');
  home.classList.remove('zxw_viewOn');
  chat.classList.remove('zxw_viewOn');
  if (name === 'chat') {
    chat.classList.add('zxw_viewOn');
  } else {
    home.classList.add('zxw_viewOn');
  }
}

// 绑定浮球与返回按钮
function zxw_initHome() {
  var fab = document.getElementById('zxw_aiFab');
  var back = document.getElementById('zxw_backHome');
  if (fab) fab.addEventListener('click', function () { zxw_switchView('chat'); });
  if (back) back.addEventListener('click', function () { zxw_switchView('home'); });
}

document.addEventListener('DOMContentLoaded', zxw_initHome);
