// 姓名：张曦文 | 学号：24002120320 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
// 说明：首页 Canvas 背景动画（粒子星网 + 鼠标连线）

(function () {
  'use strict';

  var zxwCanvas = document.getElementById('zxwBgCanvas');
  if (!zxwCanvas || !zxwCanvas.getContext) {
    return;
  }

  var zxwCtx = zxwCanvas.getContext('2d');
  var zxwWidth = 0;
  var zxwHeight = 0;
  var zxwDpr = 1;
  var zxwParticles = [];
  var zxwFrameId = null;

  var zxwMouse = { x: -9999, y: -9999 };
  var zxwReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 参数配置：密度、速度、连线距离
  var zxwConfig = {
    density: 16000,
    maxCount: 110,
    minRadius: 0.9,
    maxRadius: 2.2,
    speed: 0.22,
    linkDistance: 132,
    mouseDistance: 168
  };

  // 按画布尺寸计算粒子数量并初始化
  function zxwCreateParticles() {
    var zxwTarget = Math.min(zxwConfig.maxCount, Math.floor((zxwWidth * zxwHeight) / zxwConfig.density));
    zxwParticles = [];

    for (var zxwI = 0; zxwI < zxwTarget; zxwI += 1) {
      var zxwAngle = Math.random() * Math.PI * 2;
      var zxwSpeed = zxwConfig.speed * (0.4 + Math.random() * 0.9);

      zxwParticles.push({
        x: Math.random() * zxwWidth,
        y: Math.random() * zxwHeight,
        vx: Math.cos(zxwAngle) * zxwSpeed,
        vy: Math.sin(zxwAngle) * zxwSpeed,
        r: zxwConfig.minRadius + Math.random() * (zxwConfig.maxRadius - zxwConfig.minRadius),
        hue: Math.random() > 0.5 ? 194 : 258
      });
    }
  }

  // 适配设备像素比，避免高分屏模糊
  function zxwResize() {
    zxwDpr = Math.min(window.devicePixelRatio || 1, 2);
    zxwWidth = window.innerWidth;
    zxwHeight = window.innerHeight;

    zxwCanvas.width = Math.floor(zxwWidth * zxwDpr);
    zxwCanvas.height = Math.floor(zxwHeight * zxwDpr);
    zxwCtx.setTransform(zxwDpr, 0, 0, zxwDpr, 0, 0);

    zxwCreateParticles();

    if (zxwReduceMotion) {
      zxwDraw();
    }
  }

  // 绘制一帧
  function zxwDraw() {
    zxwCtx.clearRect(0, 0, zxwWidth, zxwHeight);

    var zxwI;
    var zxwJ;
    var zxwP;
    var zxwQ;
    var zxwDx;
    var zxwDy;
    var zxwDistance;

    // 粒子间连线
    for (zxwI = 0; zxwI < zxwParticles.length; zxwI += 1) {
      zxwP = zxwParticles[zxwI];

      for (zxwJ = zxwI + 1; zxwJ < zxwParticles.length; zxwJ += 1) {
        zxwQ = zxwParticles[zxwJ];
        zxwDx = zxwP.x - zxwQ.x;
        zxwDy = zxwP.y - zxwQ.y;
        zxwDistance = Math.sqrt(zxwDx * zxwDx + zxwDy * zxwDy);

        if (zxwDistance < zxwConfig.linkDistance) {
          zxwCtx.beginPath();
          zxwCtx.strokeStyle = 'rgba(120, 180, 255, ' + (0.16 * (1 - zxwDistance / zxwConfig.linkDistance)).toFixed(3) + ')';
          zxwCtx.lineWidth = 1;
          zxwCtx.moveTo(zxwP.x, zxwP.y);
          zxwCtx.lineTo(zxwQ.x, zxwQ.y);
          zxwCtx.stroke();
        }
      }
    }

    // 粒子与鼠标连线
    for (zxwI = 0; zxwI < zxwParticles.length; zxwI += 1) {
      zxwP = zxwParticles[zxwI];
      zxwDx = zxwP.x - zxwMouse.x;
      zxwDy = zxwP.y - zxwMouse.y;
      zxwDistance = Math.sqrt(zxwDx * zxwDx + zxwDy * zxwDy);

      if (zxwDistance < zxwConfig.mouseDistance) {
        zxwCtx.beginPath();
        zxwCtx.strokeStyle = 'rgba(167, 139, 250, ' + (0.3 * (1 - zxwDistance / zxwConfig.mouseDistance)).toFixed(3) + ')';
        zxwCtx.lineWidth = 1;
        zxwCtx.moveTo(zxwP.x, zxwP.y);
        zxwCtx.lineTo(zxwMouse.x, zxwMouse.y);
        zxwCtx.stroke();
      }
    }

    // 粒子本身
    for (zxwI = 0; zxwI < zxwParticles.length; zxwI += 1) {
      zxwP = zxwParticles[zxwI];

      zxwCtx.beginPath();
      zxwCtx.fillStyle = 'hsla(' + zxwP.hue + ', 92%, 72%, 0.85)';
      zxwCtx.shadowColor = 'hsla(' + zxwP.hue + ', 92%, 66%, 0.9)';
      zxwCtx.shadowBlur = 8;
      zxwCtx.arc(zxwP.x, zxwP.y, zxwP.r, 0, Math.PI * 2);
      zxwCtx.fill();
      zxwCtx.shadowBlur = 0;
    }
  }

  // 更新粒子位置
  function zxwUpdate() {
    for (var zxwI = 0; zxwI < zxwParticles.length; zxwI += 1) {
      var zxwP = zxwParticles[zxwI];

      zxwP.x += zxwP.vx;
      zxwP.y += zxwP.vy;

      // 边界回弹
      if (zxwP.x < -20 || zxwP.x > zxwWidth + 20) {
        zxwP.vx = -zxwP.vx;
      }
      if (zxwP.y < -20 || zxwP.y > zxwHeight + 20) {
        zxwP.vy = -zxwP.vy;
      }
    }
  }

  // 主循环
  function zxwLoop() {
    zxwUpdate();
    zxwDraw();
    zxwFrameId = window.requestAnimationFrame(zxwLoop);
  }

  function zxwStart() {
    if (zxwReduceMotion) {
      return;
    }
    if (zxwFrameId === null) {
      zxwLoop();
    }
  }

  function zxwStop() {
    if (zxwFrameId !== null) {
      window.cancelAnimationFrame(zxwFrameId);
      zxwFrameId = null;
    }
  }

  window.addEventListener('resize', zxwResize);

  window.addEventListener('pointermove', function (zxwEvent) {
    zxwMouse.x = zxwEvent.clientX;
    zxwMouse.y = zxwEvent.clientY;
  });

  window.addEventListener('pointerleave', function () {
    zxwMouse.x = -9999;
    zxwMouse.y = -9999;
  });

  // 页面切到后台时暂停动画，节省性能
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      zxwStop();
    } else {
      zxwStart();
    }
  });

  zxwResize();
  zxwStart();

  // 调用后端健康检查接口，把服务端返回输出到控制台
  window.fetch('/api/zxw/health')
    .then(function (zxwResponse) {
      return zxwResponse.json();
    })
    .then(function (zxwData) {
      console.log('[zxw] 后端健康检查：', zxwData);
    })
    .catch(function (zxwError) {
      console.error('[zxw] 后端健康检查失败：', zxwError);
    });
})();
