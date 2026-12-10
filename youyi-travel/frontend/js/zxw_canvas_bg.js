/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：首页 canvas 背景动画（漂浮粒子 + 连线，原生 JavaScript 实现）
*/
(function () {
  var zxwCanvas = document.getElementById('zxwBgCanvas');
  if (!zxwCanvas) {
    return;
  }
  var zxwCtx = zxwCanvas.getContext('2d');

  var zxwParticles = [];
  var zxwParticleCount = 80;
  var zxwLinkDistance = 140;
  var zxwMouse = { x: null, y: null };

  // 调整画布尺寸
  function zxwResize() {
    zxwCanvas.width = window.innerWidth;
    zxwCanvas.height = window.innerHeight;
  }

  // 初始化粒子
  function zxwInitParticles() {
    zxwParticles = [];
    for (var i = 0; i < zxwParticleCount; i++) {
      zxwParticles.push({
        x: Math.random() * zxwCanvas.width,
        y: Math.random() * zxwCanvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: Math.random() * 2 + 1
      });
    }
  }

  // 绘制一帧
  function zxwDraw() {
    zxwCtx.clearRect(0, 0, zxwCanvas.width, zxwCanvas.height);

    for (var i = 0; i < zxwParticles.length; i++) {
      var p = zxwParticles[i];

      // 移动
      p.x += p.vx;
      p.y += p.vy;

      // 边界反弹
      if (p.x < 0 || p.x > zxwCanvas.width) {
        p.vx = -p.vx;
      }
      if (p.y < 0 || p.y > zxwCanvas.height) {
        p.vy = -p.vy;
      }

      // 绘制粒子
      zxwCtx.beginPath();
      zxwCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      zxwCtx.fillStyle = 'rgba(127, 195, 255, 0.85)';
      zxwCtx.fill();

      // 粒子之间连线
      for (var j = i + 1; j < zxwParticles.length; j++) {
        var q = zxwParticles[j];
        var dx = p.x - q.x;
        var dy = p.y - q.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < zxwLinkDistance) {
          zxwCtx.beginPath();
          zxwCtx.moveTo(p.x, p.y);
          zxwCtx.lineTo(q.x, q.y);
          zxwCtx.strokeStyle = 'rgba(64, 158, 255,' + (0.25 * (1 - dist / zxwLinkDistance)) + ')';
          zxwCtx.stroke();
        }
      }

      // 鼠标附近连线
      if (zxwMouse.x !== null) {
        var mdx = p.x - zxwMouse.x;
        var mdy = p.y - zxwMouse.y;
        var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < zxwLinkDistance + 40) {
          zxwCtx.beginPath();
          zxwCtx.moveTo(p.x, p.y);
          zxwCtx.lineTo(zxwMouse.x, zxwMouse.y);
          zxwCtx.strokeStyle = 'rgba(255, 255, 255,' + (0.3 * (1 - mdist / (zxwLinkDistance + 40))) + ')';
          zxwCtx.stroke();
        }
      }
    }

    requestAnimationFrame(zxwDraw);
  }

  window.addEventListener('resize', function () {
    zxwResize();
    zxwInitParticles();
  });

  window.addEventListener('mousemove', function (event) {
    zxwMouse.x = event.clientX;
    zxwMouse.y = event.clientY;
  });

  window.addEventListener('mouseout', function () {
    zxwMouse.x = null;
    zxwMouse.y = null;
  });

  zxwResize();
  zxwInitParticles();
  zxwDraw();
})();
