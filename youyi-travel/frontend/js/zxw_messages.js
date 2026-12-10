/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：消息页脚本（携程风格）：固定系统消息号 + 真实接口 /api/message/list（需登录），
        未读消息渲染红点，未登录时给出友好登录提示
*/

// 固定的系统消息号行（复刻截图中的「消息号动态」「活动优惠」）
function zxwRenderSystemRows() {
  return '<div class="zxw-msg-item">' +
    '<span class="zxw-msg-avatar" style="background:linear-gradient(160deg,#6fb0ff,#3d8bfd)">💧</span>' +
    '<div class="zxw-msg-main"><div class="zxw-msg-top"><b>消息号动态</b>' +
    '<span class="zxw-msg-newtag">🌿 发现新内容</span>' +
    '<span class="zxw-msg-time">20:02</span></div>' +
    '<p class="zxw-msg-sub">[108条]鸿鹄逸游：上海F1围场俱乐部，尊享观赛...</p></div>' +
    '<i class="zxw-msg-red"></i></div>' +
    '<div class="zxw-msg-item">' +
    '<span class="zxw-msg-avatar" style="background:linear-gradient(160deg,#ff9d5c,#ff5a5a)">🎬</span>' +
    '<div class="zxw-msg-main"><div class="zxw-msg-top"><b>活动优惠</b>' +
    '<span class="zxw-msg-time">14:14</span></div>' +
    '<p class="zxw-msg-sub">❄【不负冬日好时光】钜惠来袭&gt;&gt;</p></div>' +
    '<i class="zxw-msg-red"></i></div>';
}

// 加载真实消息（需登录）
function zxwLoadMessages() {
  var box = document.getElementById('zxwMsgList');
  if (!zxwGetToken()) {
    console.log('消息页：当前未登录');
    box.innerHTML = zxwRenderSystemRows() +
      '<p class="zxw-loading-tip">登录后可查看账户通知与私信 · <a href="login.html" style="color:#2f7ff2;font-weight:600">去登录</a></p>';
    return;
  }
  zxwAuthRequest('/api/message/list').then(function (result) {
    console.log('消息列表返回：', result);
    if (!result || result.code !== 0) {
      box.innerHTML = zxwRenderSystemRows() +
        '<p class="zxw-loading-tip" style="color:#c93030">加载失败：' + ((result && result.msg) || '网络错误') + '</p>';
      return;
    }
    var list = result.data.list;
    var unread = list.filter(function (m) { return !m.zxw_is_read; }).length;
    console.log('未读消息数：', unread);
    // 顶部标题与铃铛红点随未读数变化
    document.getElementById('zxwMsgTitle').textContent = '消息(' + Math.max(unread, 1) + ')';
    var dot = document.getElementById('zxwBellDot');
    if (dot && unread === 0) dot.style.display = 'none';

    var html = zxwRenderSystemRows();
    list.forEach(function (m) {
      var date = (m.zxw_created_at || '').slice(11, 16) || (m.zxw_created_at || '').slice(0, 10);
      html += '<div class="zxw-msg-item">' +
        '<img class="zxw-msg-avatar" src="' + m.zxw_avatar + '" alt="头像">' +
        '<div class="zxw-msg-main"><div class="zxw-msg-top"><b>' + zxwEscape(m.zxw_nickname) + '</b>' +
        '<span class="zxw-msg-time">' + date + '</span></div>' +
        '<p class="zxw-msg-sub">' + zxwEscape(m.zxw_content) + '</p></div>' +
        (m.zxw_is_read ? '' : '<i class="zxw-msg-red"></i>') +
        '</div>';
    });
    box.innerHTML = html;
  });
}

zxwLoadMessages();
