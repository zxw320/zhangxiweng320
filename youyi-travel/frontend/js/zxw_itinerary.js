/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：行程页脚本（携程风格）：城市攻略横滑卡（真实接口 /api/post/list）、
        行程清单勾选（JS 交互）、登录用户问候（/api/user/itinerary）
*/

// ===== 添加行程：展开/收起待办清单 =====
function zxwToggleChecklist() {
  var card = document.getElementById('zxwChecklistCard');
  var show = card.style.display === 'none';
  card.style.display = show ? 'block' : 'none';
  console.log('行程清单展开：', show);
}

// ===== 行程清单数据（前端演示数据） =====
var zxwItems = [
  { text: '预订杭州西湖畔精品民宿', date: '12 月 20 日前', done: true },
  { text: '购买高铁票（北京 → 杭州）', date: '12 月 22 日', done: false },
  { text: '整理相机与登山鞋', date: '出发前一天', done: false },
  { text: '查天气并准备雨具', date: '出发前一天', done: false },
  { text: '逛灵隐寺 + 西溪湿地', date: '12 月 26 日', done: false },
  { text: '品尝西湖醋鱼和龙井虾仁', date: '12 月 26 日', done: false }
];

function zxwRenderItems() {
  var html = '';
  zxwItems.forEach(function (it, i) {
    html += '<div class="zxw-it-item' + (it.done ? ' zxw-done' : '') + '">' +
      '<div class="zxw-it-check" onclick="zxwToggleItem(' + i + ')">✓</div>' +
      '<span class="zxw-it-text">' + zxwEscape(it.text) + '</span>' +
      '<span class="zxw-it-date">' + it.date + '</span></div>';
  });
  document.getElementById('zxwItList').innerHTML = html;
}

// JS 交互效果：勾选行程项
function zxwToggleItem(i) {
  zxwItems[i].done = !zxwItems[i].done;
  console.log('行程项状态变更：', zxwItems[i]);
  zxwRenderItems();
}

// ===== 南京攻略横滑卡（真实帖子数据） =====
var zxwGuideTags = ['攻略合集', '笔记', '线路'];
var zxwGuideImgs = ['images/city-palace.jpg', 'images/banner-ink.jpg', 'images/water-town.jpg', 'images/food.jpg', 'images/hotel-lobby.jpg'];

// 本地演示攻略数据：直接双击打开页面（file://，无后端接口）时兜底使用
var zxwDemoGuides = [
  { zxw_title: '一座牛首山，半部金陵史', zxw_nickname: '一天到晚游泳的鱼儿', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/city-palace.jpg' },
  { zxw_title: '谁懂！南京栖霞山枫叶直接夯爆🍁', zxw_nickname: '摆烂小鱼旅行博主', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/banner-ink.jpg' },
  { zxw_title: '南京德基广场新街口逛吃路线', zxw_nickname: '金陵小灵通', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/food.jpg' },
  { zxw_title: '夜泊秦淮：内秦淮河画舫体验', zxw_nickname: '江南夜航员', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/water-town.jpg' },
  { zxw_title: '颐和路民国建筑漫步指南', zxw_nickname: '老城南居民', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/hotel-lobby.jpg' }
];

function zxwLoadGuides() {
  var box = document.getElementById('zxwGuideScroll');
  zxwRequest('/api/post/list?page=1&pageSize=5').then(function (result) {
    console.log('攻略数据返回：', result);
    if (!result || result.code !== 0 || result.data.list.length === 0) {
      console.warn('攻略接口不可用（可能是直接双击打开页面），改用本地演示数据');
      result = { code: 0, data: { list: zxwDemoGuides } };
    }
    var html = '';
    result.data.list.forEach(function (p, i) {
      var img = p.zxw_image || zxwGuideImgs[i % zxwGuideImgs.length];
      html += '<a class="zxw-guide-card" href="community.html">' +
        '<div class="zxw-guide-cover">' +
        '<img src="' + zxwResUrl(img) + '" alt="攻略封面" loading="lazy">' +
        '<span class="zxw-guide-tag">' + zxwGuideTags[i % zxwGuideTags.length] + '</span>' +
        (i % 2 === 0 ? '<span class="zxw-guide-play">▶</span>' : '') +
        '<span class="zxw-guide-author"><img src="' + zxwResUrl(p.zxw_avatar) + '" alt="作者">' + zxwEscape(p.zxw_nickname) + '</span>' +
        '</div>' +
        '<p class="zxw-guide-title">' + zxwEscape(p.zxw_title) + '</p></a>';
    });
    box.innerHTML = html;
  });
}

// 初始化
zxwRenderItems();
zxwLoadGuides();

// 已登录时拉取用户行程数据展示问候语
if (zxwGetToken()) {
  zxwAuthRequest('/api/user/itinerary').then(function (result) {
    console.log('行程页用户数据：', result);
    if (result && result.code === 0) {
      document.getElementById('zxwItGreeting').textContent =
        '你好，' + result.data.nickname + '！你共有 ' + result.data.messageCount + ' 条未处理消息。';
    }
  });
}
