/* ============================================================
   豆瓣「我的」页 · 推荐流 ↔ 内嵌后台视图切换
   姓名：张曦文 | 学号：24002120320 | 时间：2026-12-08 | 大模型：Kimi-K3
   ============================================================ */

// 切换到内嵌后台视图
function zxw_openAdmin() {
  document.getElementById('zxw_recommendView').style.display = 'none';
  document.getElementById('zxw_adminView').style.display = 'flex';
  window.scrollTo(0, 0);
}

// 切回推荐流
function zxw_closeAdmin() {
  document.getElementById('zxw_adminView').style.display = 'none';
  document.getElementById('zxw_recommendView').style.display = 'block';
  window.scrollTo(0, 0);
}

// 页面初始化：绑定「进入后台管理」链接、返回推荐流按钮
function zxw_mineInit() {
  document.getElementById('zxw_enterAdmin').addEventListener('click', function (e) {
    e.preventDefault();
    zxw_openAdmin();
  });
  document.getElementById('zxw_backToFeed').addEventListener('click', function (e) {
    e.preventDefault();
    zxw_closeAdmin();
  });
}

document.addEventListener('DOMContentLoaded', zxw_mineInit);
