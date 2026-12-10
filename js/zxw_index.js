/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：首页脚本：头部 Canvas 粒子动画（适配手机容器）、全站入口宫格开关、
        搜索跳转、推荐酒店加载（真实接口 /api/hotel/list）
*/

// ===== Canvas 粒子上升动画（背景动画，适配 480px 手机容器） =====
function zxwInitCanvas() {
  var canvas = document.getElementById('zxwBgCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var header = canvas.parentElement;

  function resize() {
    canvas.width = header.offsetWidth;
    canvas.height = header.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  var particles = [];
  for (var i = 0; i < 40; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.4 + 0.8,
      speed: Math.random() * 0.8 + 0.25,
      alpha: Math.random() * 0.45 + 0.15,
      drift: (Math.random() - 0.5) * 0.4
    });
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(function (p) {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -6) { p.y = canvas.height + 6; p.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + p.alpha + ')';
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
  console.log('首页 Canvas 粒子动画已启动');
}

// ===== 展开/收起全站页面入口宫格 =====
function zxwToggleAllGrid() {
  var grid = document.getElementById('zxwAllGrid');
  grid.classList.toggle('zxw-open');
  console.log('更多产品宫格展开状态：', grid.classList.contains('zxw-open'));
}

// ===== 搜索跳转（跳到酒店列表页） =====
function zxwSearch() {
  var kw = document.getElementById('zxwSearchInput').value.trim();
  console.log('搜索关键词：', kw);
  location.href = 'hotel-list.html?keyword=' + encodeURIComponent(kw);
}
function zxwSearchKey(e) {
  if (e.key === 'Enter') zxwSearch();
}
function zxwSearchCity(city) {
  console.log('按城市搜索：', city);
  location.href = 'hotel-list.html?city=' + encodeURIComponent(city);
}
function zxwSearchKeyword(kw) {
  console.log('按品牌搜索：', kw);
  location.href = 'hotel-list.html?keyword=' + encodeURIComponent(kw);
}

// 本地演示酒店数据：直接双击打开页面（file://，无后端接口）时兜底使用
var zxwDemoHotels = [
  { zxw_id: 1, zxw_name: '三亚湾海景度假村', zxw_price: 888, zxw_rating: 4.9, zxw_image: 'images/hotel-resort.jpg' },
  { zxw_id: 2, zxw_name: '西湖畔精品民宿', zxw_price: 388, zxw_rating: 4.8, zxw_image: 'images/water-town.jpg' },
  { zxw_id: 3, zxw_name: '三亚海棠湾亲子酒店', zxw_price: 1088, zxw_rating: 4.8, zxw_image: 'images/beach-coast.jpg' },
  { zxw_id: 4, zxw_name: '千岛湖度假酒店', zxw_price: 698, zxw_rating: 4.7, zxw_image: 'images/banner-ink.jpg' },
  { zxw_id: 5, zxw_name: '锦里温泉酒店', zxw_price: 668, zxw_rating: 4.7, zxw_image: 'images/hotel-lobby.jpg' },
  { zxw_id: 6, zxw_name: '园林雅居酒店', zxw_price: 528, zxw_rating: 4.6, zxw_image: 'images/city-palace.jpg' },
  { zxw_id: 7, zxw_name: '洱海湖畔客栈', zxw_price: 328, zxw_rating: 4.6, zxw_image: 'images/grassland.jpg' },
  { zxw_id: 8, zxw_name: '王府井商务酒店', zxw_price: 458, zxw_rating: 4.5, zxw_image: 'images/hotel-room.jpg' }
];

// ===== 加载推荐酒店（真实接口数据）：第一家的名称填入直播间促销卡，其余横向滚动展示 =====
function zxwLoadHotels() {
  var box = document.getElementById('zxwHotelScroll');
  zxwRequest('/api/hotel/list?page=1&pageSize=8').then(function (result) {
    console.log('推荐酒店加载完成：', result);
    if (!result || result.code !== 0) {
      console.warn('酒店接口不可用（可能是直接双击打开页面），改用本地演示数据');
      result = { code: 0, data: { list: zxwDemoHotels } };
    }
    var list = result.data.list;
    if (list.length > 0) {
      var promo = document.getElementById('zxwPromoHotel');
      if (promo) promo.textContent = zxwEscape(list[0].zxw_name) + ' 热卖中！';
    }
    var html = '';
    list.forEach(function (h) {
      html += '<a class="zxw-hotel-mini" href="hotel-detail.html?id=' + h.zxw_id + '">' +
        '<img src="' + zxwResUrl(h.zxw_image) + '" alt="' + zxwEscape(h.zxw_name) + '" loading="lazy">' +
        '<div class="zxw-hotel-mini-body"><b>' + zxwEscape(h.zxw_name) + '</b>' +
        '<div class="zxw-hotel-mini-foot"><span class="zxw-p">¥' + h.zxw_price + '<small>/晚起</small></span>' +
        '<span class="zxw-r">★ ' + h.zxw_rating + '</span></div></div></a>';
    });
    box.innerHTML = html;
  });
}

// 初始化
zxwInitCanvas();
zxwLoadHotels();
