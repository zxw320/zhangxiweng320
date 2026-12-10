/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：我的页脚本（携程风格）：登录态校验（/api/user/profile），已登录渲染
        昵称/头像/角色，未登录展示登录入口
*/

(function zxwInitProfile() {
  var avatar = document.getElementById('zxwAvatar');
  var nickname = document.getElementById('zxwNickname');
  var loginTip = document.getElementById('zxwLoginTip');
  var logoutBtn = document.getElementById('zxwLogoutBtn');

  if (!zxwGetToken()) {
    console.log('我的页：当前未登录');
    nickname.textContent = '尊敬的会员';
    loginTip.innerHTML = '<a href="login.html">登录 / 注册 ›</a>，即可同步订单与收藏';
    logoutBtn.style.display = 'none';
    return;
  }
  zxwAuthRequest('/api/user/profile').then(function (result) {
    console.log('个人信息返回：', result);
    if (!result || result.code !== 0) return;
    var u = result.data;
    avatar.src = zxwResUrl(u.zxw_avatar);
    nickname.textContent = u.zxw_nickname;
    loginTip.textContent = '账号：' + u.zxw_username + ' · ' +
      (u.zxw_role === 'admin' ? '管理员' : '普通会员') +
      ' · 注册于 ' + ((u.zxw_created_at || '').slice(0, 10) || '-');
    logoutBtn.style.display = 'block';
  });
})();
