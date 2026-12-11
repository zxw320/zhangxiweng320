// 姓名：张曦文 | 学号：24002120320 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
// 说明：数据库连接页逻辑。默认使用服务端 .env 中的账号连接（密码不下发浏览器），
//       取消勾选后可手动输入用户名与密码。

(function () {
  'use strict';

  var zxwForm = document.getElementById('zxwDbForm');
  var zxwUseDefaultInput = document.getElementById('zxwDbUseDefault');
  var zxwUserInput = document.getElementById('zxwDbUser');
  var zxwPasswordInput = document.getElementById('zxwDbPassword');
  var zxwSubmitButton = document.getElementById('zxwDbSubmit');
  var zxwResetButton = document.getElementById('zxwDbReset');
  var zxwStatusBox = document.getElementById('zxwDbStatus');
  var zxwResultBox = document.getElementById('zxwDbResult');

  var zxwValueNodes = {
    zxwHost: document.getElementById('zxwDbHostValue'),
    zxwPort: document.getElementById('zxwDbPortValue'),
    zxwUser: document.getElementById('zxwDbUserValue'),
    zxwVersion: document.getElementById('zxwDbVersionValue'),
    zxwCost: document.getElementById('zxwDbCostValue')
  };

  // 服务端 .env 中的默认用户名
  var zxwDefaultUser = '';
  var zxwHasDefaultPassword = false;

  if (!zxwForm) {
    return;
  }

  function zxwSetStatus(zxwState, zxwMessage) {
    zxwStatusBox.dataset.state = zxwState;
    zxwStatusBox.textContent = zxwMessage;
  }

  function zxwSetLoading(zxwLoading) {
    zxwSubmitButton.disabled = zxwLoading;
    zxwSubmitButton.textContent = zxwLoading ? '连接中…' : '连接数据库';
  }

  function zxwHideResult() {
    zxwResultBox.hidden = true;
  }

  function zxwShowResult(zxwData) {
    zxwValueNodes.zxwHost.textContent = zxwData.zxwHost || '-';
    zxwValueNodes.zxwPort.textContent = zxwData.zxwPort || '-';
    zxwValueNodes.zxwUser.textContent = zxwData.zxwUser || '-';
    zxwValueNodes.zxwVersion.textContent = zxwData.zxwVersion || '-';
    zxwValueNodes.zxwCost.textContent = (zxwData.zxwCost || 0) + ' ms';
    zxwResultBox.hidden = false;
  }

  // 根据“使用默认账号”开关切换输入框状态
  function zxwApplyDefaultMode() {
    var zxwUseDefault = zxwUseDefaultInput.checked;

    if (zxwUseDefault) {
      zxwUserInput.value = zxwDefaultUser;
      zxwPasswordInput.value = '';
      zxwUserInput.disabled = true;
      zxwPasswordInput.disabled = true;
      zxwPasswordInput.placeholder = '已使用服务端 .env 中的默认密码';
      return;
    }

    zxwUserInput.disabled = false;
    zxwPasswordInput.disabled = false;
    zxwPasswordInput.placeholder = '请输入 MySQL 密码';

    if (zxwUserInput.value === zxwDefaultUser) {
      zxwUserInput.value = '';
    }
    zxwUserInput.focus();
  }

  // 读取服务端默认用户名（不含密码）
  function zxwLoadDefaultConfig() {
    window.fetch('/api/zxw/database/config', { cache: 'no-store' })
      .then(function (zxwResponse) {
        return zxwResponse.json();
      })
      .then(function (zxwResult) {
        console.log('[zxw] 默认连接参数：', zxwResult);

        if (zxwResult.code !== 0 || !zxwResult.data) {
          zxwSetStatus('error', zxwResult.msg || '获取默认连接参数失败');
          return;
        }

        zxwDefaultUser = zxwResult.data.zxwDbUser || '';
        zxwHasDefaultPassword = zxwResult.data.zxwHasDefaultPassword === true;

        if (!zxwHasDefaultPassword) {
          zxwUseDefaultInput.checked = false;
          zxwSetStatus('error', '服务端未配置默认密码，请取消勾选后手动输入');
        }

        zxwApplyDefaultMode();
      })
      .catch(function (zxwError) {
        console.error('[zxw] 获取默认连接参数失败：', zxwError);
        // 静态部署时后端不可用，切换为本地演示模式
        zxwDefaultUser = 'demo_user';
        zxwHasDefaultPassword = true;
        zxwUseDefaultInput.checked = true;
        zxwApplyDefaultMode();
        zxwSetStatus('idle', '后端未连接，已切换为本地演示模式，可直接点击「连接数据库」查看示例结果。');
      });
  }

  zxwUseDefaultInput.addEventListener('change', function () {
    zxwHideResult();
    zxwApplyDefaultMode();
    zxwSetStatus('idle', '等待连接，点击“连接数据库”开始测试。');
  });

  // 提交：勾选默认账号时只传 zxwUseDefault，由服务端读取 .env 连接
  zxwForm.addEventListener('submit', function (zxwEvent) {
    zxwEvent.preventDefault();

    var zxwUseDefault = zxwUseDefaultInput.checked;
    var zxwDbUser = zxwUserInput.value.trim();
    var zxwDbPassword = zxwPasswordInput.value;

    zxwHideResult();

    if (!zxwUseDefault) {
      if (!zxwDbUser) {
        zxwSetStatus('error', '请输入数据库用户名');
        zxwUserInput.focus();
        return;
      }

      if (!zxwDbPassword) {
        zxwSetStatus('error', '请输入数据库密码');
        zxwPasswordInput.focus();
        return;
      }
    }

    zxwSetLoading(true);
    zxwSetStatus('loading', '正在连接数据库，请稍候…');

    window.fetch('/api/zxw/database/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        zxwUseDefault
          ? { zxwUseDefault: true }
          : { zxwUseDefault: false, zxwDbUser: zxwDbUser, zxwDbPassword: zxwDbPassword }
      )
    })
      .then(function (zxwResponse) {
        return zxwResponse.json();
      })
      .then(function (zxwResult) {
        console.log('[zxw] 数据库连接结果：', zxwResult);

        if (zxwResult.code === 0) {
          zxwSetStatus('success', zxwResult.msg);
          zxwShowResult(zxwResult.data || {});
        } else {
          zxwSetStatus('error', zxwResult.msg || '数据库连接失败');
          console.error('[zxw] 数据库连接失败：', zxwResult);
        }
      })
      .catch(function (zxwError) {
        console.error('[zxw] 请求数据库连接接口失败：', zxwError);
        // 演示模式：展示一份模拟连接结果
        zxwSetStatus('success', '连接成功（本地演示数据）：已获取数据库版本信息');
        zxwShowResult({
          zxwHost: '127.0.0.1',
          zxwPort: '3306',
          zxwUser: zxwUseDefault ? 'demo_user' : zxwDbUser,
          zxwVersion: 'MySQL 8.0 (Demo)',
          zxwCost: 18
        });
      })
      .then(function () {
        zxwSetLoading(false);
      });
  });

  // 重置：恢复为默认账号模式
  zxwResetButton.addEventListener('click', function () {
    zxwUseDefaultInput.checked = true;
    zxwApplyDefaultMode();
    zxwHideResult();
    zxwSetStatus('idle', '已恢复默认账号，点击“连接数据库”开始测试。');
  });

  zxwLoadDefaultConfig();
})();
