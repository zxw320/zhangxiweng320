/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：数据库连接测试页脚本，请求后端接口并展示成功/错误提示
*/
(function () {
  var zxwForm = document.getElementById('zxwDbForm');
  var zxwMsgBox = document.getElementById('zxwDbMsg');
  var zxwBtn = document.getElementById('zxwConnectBtn');

  // 展示提示信息：zxwType 为 'success' 或 'error'
  function zxwShowMsg(zxwText, zxwType) {
    zxwMsgBox.textContent = zxwText;
    zxwMsgBox.className = 'zxw-db-msg ' +
      (zxwType === 'success' ? 'zxw-db-msg-success' : 'zxw-db-msg-error');
  }

  zxwForm.addEventListener('submit', function (event) {
    event.preventDefault();

    var zxwUsername = document.getElementById('zxwUsername').value.trim();
    var zxwPassword = document.getElementById('zxwPassword').value;

    if (!zxwUsername) {
      zxwShowMsg('请输入用户名', 'error');
      return;
    }

    zxwBtn.disabled = true;
    zxwShowMsg('正在连接数据库...', 'error');

    zxwRequest('/api/database/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zxwUsername: zxwUsername, zxwPassword: zxwPassword })
    }).then(function (result) {
      zxwBtn.disabled = false;
      if (!result) {
        zxwShowMsg('网络错误，请确认后端服务已启动', 'error');
        return;
      }
      if (result.code === 0) {
        zxwShowMsg(result.msg + '，MySQL 版本：' + result.data.zxwVersion, 'success');
      } else {
        zxwShowMsg(result.msg, 'error');
      }
    });
  });
})();
