/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-10 | 大模型：GLM-5.3-Flash
  说明：数据库连接测试页脚本，请求后端接口并展示成功/错误提示；
        演示模式（静态部署）下渲染内置的表结构与数据概览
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
        // 演示模式：接口返回表结构与数据概览时，渲染在提示信息下方
        if (result.data.zxwTables && result.data.zxwTables.length) {
          var zxwTablesBox = document.getElementById('zxwDbTables');
          if (!zxwTablesBox) {
            zxwTablesBox = document.createElement('div');
            zxwTablesBox.id = 'zxwDbTables';
            zxwMsgBox.insertAdjacentElement('afterend', zxwTablesBox);
          }
          zxwTablesBox.innerHTML =
            '<div class="zxw-db-tables" style="margin-top:14px;padding:12px 14px;border:1px solid #e3e9f2;border-radius:10px;background:#fff">' +
            '<div style="font-size:13px;font-weight:600;color:#33415c;margin-bottom:6px">数据表概览（演示数据，共 ' + result.data.zxwTables.length + ' 张表）</div>' +
            result.data.zxwTables.map(function (t) {
              return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:13px;padding:6px 0;border-bottom:1px dashed #e3e9f2">' +
                '<span style="font-family:Consolas,monospace">' + zxwEscape(t.name) + '</span>' +
                '<span style="color:#7b879b">' + zxwEscape(t.desc) + ' · 约 ' + t.rows + ' 条</span></div>';
            }).join('') + '</div>';
          console.log('数据库表概览（演示）：', result.data.zxwTables);
        }
      } else {
        zxwShowMsg(result.msg, 'error');
      }
    });
  });
})();
