/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：后台管理脚本：登录态拦截、仪表盘（本地 ECharts）、三实体 CRUD 模态框
*/

// ===== 登录态校验：未登录跳转登录页 =====
if (!zxwGetToken()) {
  console.warn('后台管理：未登录，跳转登录页');
  alert('请先登录后再访问后台管理系统');
  location.href = 'login.html';
}

var zxwAdminHotelPage = 1, zxwAdminPostPage = 1, zxwAdminUserPage = 1;
var zxwModalMode = '';   // create / edit
var zxwModalEntity = ''; // hotel / post / user
var zxwModalId = 0;
var zxwCharts = {};

// ===== 标签页切换 =====
function zxwSwitchTab(name) {
  document.querySelectorAll('.zxw-admin-tab').forEach(function (t) {
    t.classList.toggle('zxw-cur', t.dataset.tab === name);
  });
  document.getElementById('zxwTabDash').style.display = name === 'dash' ? '' : 'none';
  document.getElementById('zxwTabHotel').style.display = name === 'hotel' ? '' : 'none';
  document.getElementById('zxwTabPost').style.display = name === 'post' ? '' : 'none';
  document.getElementById('zxwTabUser').style.display = name === 'user' ? '' : 'none';
  console.log('后台切换到：', name);
  if (name === 'dash') zxwLoadDash();
  if (name === 'hotel') zxwLoadAdminHotel();
  if (name === 'post') zxwLoadAdminPost();
  if (name === 'user') zxwLoadAdminUser();
}

// ===== 仪表盘 =====
function zxwLoadDash() {
  zxwAuthRequest('/api/admin/stat/overview').then(function (result) {
    console.log('仪表盘统计返回：', result);
    if (!result || result.code !== 0) return;
    var d = result.data;

    // 统计卡片
    var cards = [
      { icon: 'zxw-icon-home', label: '酒店', value: d.counts.hotel },
      { icon: 'zxw-icon-footprint', label: '帖子', value: d.counts.post },
      { icon: 'zxw-icon-user', label: '用户', value: d.counts.user },
      { icon: 'zxw-icon-message', label: '消息', value: d.counts.message },
      { icon: 'zxw-icon-footprint', label: '知识库文档', value: d.counts.kb },
      { icon: 'zxw-icon-todo', label: 'AI 会话', value: d.counts.chatSession }
    ];
    document.getElementById('zxwStatGrid').innerHTML = cards.map(function (c) {
      return '<div class="zxw-stat-card"><span class="zxw-iconfont ' + c.icon + '"></span>' +
        '<b>' + c.value + '</b><span>' + c.label + '</span></div>';
    }).join('');

    // 图表一：城市分布（饼图）
    var cityChart = echarts.init(document.getElementById('zxwChartCity'));
    cityChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      series: [{
        type: 'pie', radius: ['35%', '62%'],
        label: { fontSize: 11 },
        data: d.cityDistribution
      }]
    });
    zxwCharts.city = cityChart;

    // 图表二：类型均价（柱状图）
    var priceChart = echarts.init(document.getElementById('zxwChartPrice'));
    priceChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 50, right: 20, bottom: 40, top: 20 },
      xAxis: { type: 'category', data: d.categoryAvgPrice.map(function (r) { return r.name; }) },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar', barWidth: 34,
        itemStyle: { color: '#2f7ff2', borderRadius: [6, 6, 0, 0] },
        data: d.categoryAvgPrice.map(function (r) { return Number(r.avgPrice); })
      }]
    });
    zxwCharts.price = priceChart;

    // 图表三：点赞 TOP5（横向条形图）
    var likeChart = echarts.init(document.getElementById('zxwChartLikes'));
    var tops = d.topLikes.slice().reverse();
    likeChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 130, right: 30, bottom: 20, top: 10 },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: tops.map(function (r) { return r.name.slice(0, 12); }) },
      series: [{
        type: 'bar', barWidth: 16,
        itemStyle: { color: '#ff7d3a', borderRadius: [0, 6, 6, 0] },
        data: tops.map(function (r) { return r.value; })
      }]
    });
    zxwCharts.likes = likeChart;
  });
}

window.addEventListener('resize', function () {
  Object.values(zxwCharts).forEach(function (c) { c && c.resize(); });
});

// ===== 酒店管理 =====
function zxwLoadAdminHotel() {
  var kw = document.getElementById('zxwHotelKw').value.trim();
  zxwAuthRequest('/api/admin/hotel/list?page=' + zxwAdminHotelPage + '&pageSize=8' +
    (kw ? '&keyword=' + encodeURIComponent(kw) : '')).then(function (result) {
    console.log('后台酒店列表：', result);
    if (!result || result.code !== 0) return;
    var d = result.data;
    document.getElementById('zxwHotelTbody').innerHTML = d.list.map(function (h) {
      return '<tr><td>' + h.zxw_id + '</td>' +
        '<td><img src="' + zxwResUrl(h.zxw_image) + '" alt="封面"></td>' +
        '<td>' + zxwEscape(h.zxw_name) + '</td><td>' + zxwEscape(h.zxw_city) + '</td>' +
        '<td>' + zxwEscape(h.zxw_category) + '</td><td>¥' + h.zxw_price + '</td>' +
        '<td>★ ' + h.zxw_rating + '</td>' +
        '<td><div class="zxw-table-actions">' +
        '<button class="zxw-btn zxw-btn-ghost zxw-btn-sm" onclick="zxwOpenHotelModal(' + h.zxw_id + ')">编辑</button>' +
        '<button class="zxw-btn zxw-btn-danger zxw-btn-sm" onclick="zxwDeleteEntity(\'hotel\',' + h.zxw_id + ')">删除</button>' +
        '</div></td></tr>';
    }).join('');
    zxwRenderPager('zxwHotelPager', d, function (p) { zxwAdminHotelPage = p; zxwLoadAdminHotel(); });
  });
}

// ===== 帖子管理 =====
function zxwLoadAdminPost() {
  var kw = document.getElementById('zxwPostKw').value.trim();
  zxwAuthRequest('/api/admin/post/list?page=' + zxwAdminPostPage + '&pageSize=8' +
    (kw ? '&keyword=' + encodeURIComponent(kw) : '')).then(function (result) {
    console.log('后台帖子列表：', result);
    if (!result || result.code !== 0) return;
    var d = result.data;
    document.getElementById('zxwPostTbody').innerHTML = d.list.map(function (p) {
      return '<tr><td>' + p.zxw_id + '</td><td>' + zxwEscape(p.zxw_title) + '</td>' +
        '<td>' + zxwEscape(p.zxw_nickname || '-') + '</td><td>' + p.zxw_likes + '</td>' +
        '<td>' + (p.zxw_created_at || '').slice(0, 10) + '</td>' +
        '<td><div class="zxw-table-actions">' +
        '<button class="zxw-btn zxw-btn-ghost zxw-btn-sm" onclick="zxwOpenPostModal(' + p.zxw_id + ')">编辑</button>' +
        '<button class="zxw-btn zxw-btn-danger zxw-btn-sm" onclick="zxwDeleteEntity(\'post\',' + p.zxw_id + ')">删除</button>' +
        '</div></td></tr>';
    }).join('');
    zxwRenderPager('zxwPostPager', d, function (p) { zxwAdminPostPage = p; zxwLoadAdminPost(); });
  });
}

// ===== 用户管理 =====
function zxwLoadAdminUser() {
  var kw = document.getElementById('zxwUserKw').value.trim();
  zxwAuthRequest('/api/admin/user/list?page=' + zxwAdminUserPage + '&pageSize=8' +
    (kw ? '&keyword=' + encodeURIComponent(kw) : '')).then(function (result) {
    console.log('后台用户列表：', result);
    if (!result || result.code !== 0) return;
    var d = result.data;
    document.getElementById('zxwUserTbody').innerHTML = d.list.map(function (u) {
      return '<tr><td>' + u.zxw_id + '</td><td>' + zxwEscape(u.zxw_username) + '</td>' +
        '<td>' + zxwEscape(u.zxw_nickname) + '</td>' +
        '<td>' + (u.zxw_role === 'admin' ? '<span style="color:#ff7d3a">管理员</span>' : '普通用户') + '</td>' +
        '<td>' + (u.zxw_created_at || '').slice(0, 10) + '</td>' +
        '<td><div class="zxw-table-actions">' +
        '<button class="zxw-btn zxw-btn-ghost zxw-btn-sm" onclick="zxwOpenUserModal(' + u.zxw_id + ')">编辑</button>' +
        '<button class="zxw-btn zxw-btn-danger zxw-btn-sm" onclick="zxwDeleteEntity(\'user\',' + u.zxw_id + ')">删除</button>' +
        '</div></td></tr>';
    }).join('');
    zxwRenderPager('zxwUserPager', d, function (p) { zxwAdminUserPage = p; zxwLoadAdminUser(); });
  });
}

// ===== 通用分页渲染 =====
function zxwRenderPager(boxId, d, goFn) {
  var box = document.getElementById(boxId);
  if (d.totalPages <= 1) { box.innerHTML = '<span style="font-size:13px;color:#7b879b">共 ' + d.total + ' 条</span>'; return; }
  var html = '<button class="zxw-page-btn" onclick="zxwPagerGo(\'' + boxId + '\',1)">«</button>';
  for (var i = 1; i <= d.totalPages; i++) {
    html += '<button class="zxw-page-btn' + (i === d.page ? ' zxw-cur' : '') + '" onclick="zxwPagerGo(\'' + boxId + '\',' + i + ')">' + i + '</button>';
  }
  box.innerHTML = html;
  window['zxwGo_' + boxId] = goFn;
}
function zxwPagerGo(boxId, p) {
  window['zxwGo_' + boxId](p);
}

// ===== 删除实体 =====
function zxwDeleteEntity(entity, id) {
  if (!confirm('确定删除该' + (entity === 'hotel' ? '酒店' : entity === 'post' ? '帖子' : '用户') + '吗？删除后不可恢复。')) return;
  zxwAuthRequest('/api/admin/' + entity + '/' + id, { method: 'DELETE' }).then(function (result) {
    console.log('删除结果：', result);
    if (result && result.code === 0) {
      alert('删除成功');
      if (entity === 'hotel') zxwLoadAdminHotel();
      if (entity === 'post') zxwLoadAdminPost();
      if (entity === 'user') zxwLoadAdminUser();
    } else if (result) {
      alert(result.msg);
    }
  });
}

// ===== 模态框（新增/编辑） =====
function zxwOpenModal(title, bodyHtml, entity, mode, id) {
  zxwModalEntity = entity;
  zxwModalMode = mode;
  zxwModalId = id || 0;
  document.getElementById('zxwModalTitle').textContent = title;
  document.getElementById('zxwModalBody').innerHTML = bodyHtml;
  document.getElementById('zxwModalMask').classList.add('zxw-show');
}
function zxwCloseModal() {
  document.getElementById('zxwModalMask').classList.remove('zxw-show');
}
function zxwModalField(label, id, value, type) {
  return '<div class="zxw-field"><label>' + label + '</label>' +
    '<input type="' + (type || 'text') + '" id="' + id + '" value="' + zxwEscape(value == null ? '' : value) + '"></div>';
}

function zxwOpenHotelModal(id) {
  var isNew = !id;
  var h = isNew ? {} : null;
  var body = zxwModalField('酒店名称', 'zxwMName', '') + zxwModalField('所在城市', 'zxwMCity', '') +
    '<div class="zxw-field"><label>类型</label><select id="zxwMCat"><option>度假</option><option>商务</option><option>民宿</option><option>温泉</option></select></div>' +
    zxwModalField('每晚价格（元）', 'zxwMPrice', '', 'number') + zxwModalField('评分（0~5）', 'zxwMRating', '4.5', 'number') +
    '<div class="zxw-field"><label>封面图路径</label><select id="zxwMImage">' +
    '<option value="/images/hotel-lobby.jpg">大堂</option><option value="/images/hotel-resort.jpg">度假村</option>' +
    '<option value="/images/hotel-room.jpg">客房</option><option value="/images/hotel-twin.jpg">双床房</option>' +
    '<option value="/images/beach-coast.jpg">海景</option><option value="/images/grassland.jpg">草原</option></select></div>' +
    zxwModalField('详细地址', 'zxwMAddress', '') +
    '<div class="zxw-field"><label>酒店介绍</label><textarea id="zxwMDesc" rows="3"></textarea></div>';
  if (!isNew) {
    // 编辑：先查详情再回填
    zxwAuthRequest('/api/hotel/detail?id=' + id).then(function (result) {
      if (!result || result.code !== 0) { alert('加载详情失败'); return; }
      h = result.data;
      document.getElementById('zxwMName').value = h.zxw_name;
      document.getElementById('zxwMCity').value = h.zxw_city;
      document.getElementById('zxwMCat').value = h.zxw_category;
      document.getElementById('zxwMPrice').value = h.zxw_price;
      document.getElementById('zxwMRating').value = h.zxw_rating;
      document.getElementById('zxwMImage').value = h.zxw_image;
      document.getElementById('zxwMAddress').value = h.zxw_address;
      document.getElementById('zxwMDesc').value = h.zxw_description;
    });
  }
  zxwOpenModal(isNew ? '新增酒店' : '编辑酒店 #' + id, body, 'hotel', isNew ? 'create' : 'edit', id);
}

function zxwOpenPostModal(id) {
  var isNew = !id;
  var body = zxwModalField('帖子标题', 'zxwMTitle', '') +
    '<div class="zxw-field"><label>正文</label><textarea id="zxwMContent" rows="3"></textarea></div>' +
    zxwModalField('作者用户 ID', 'zxwMUserId', '1', 'number') +
    zxwModalField('点赞数', 'zxwMLikes', '0', 'number');
  if (!isNew) {
    zxwAuthRequest('/api/admin/post/list?page=1&pageSize=50').then(function (result) {
      if (!result || result.code !== 0) return;
      var p = result.data.list.find(function (x) { return x.zxw_id === id; });
      if (!p) return;
      document.getElementById('zxwMTitle').value = p.zxw_title;
      document.getElementById('zxwMContent').value = p.zxw_content;
      document.getElementById('zxwMUserId').value = p.zxw_user_id;
      document.getElementById('zxwMLikes').value = p.zxw_likes;
    });
  }
  zxwOpenModal(isNew ? '新增帖子' : '编辑帖子 #' + id, body, 'post', isNew ? 'create' : 'edit', id);
}

function zxwOpenUserModal(id) {
  var isNew = !id;
  var body = zxwModalField('用户名', 'zxwMUsername', '') +
    zxwModalField('昵称', 'zxwMNickname', '') +
    zxwModalField(isNew ? '密码' : '重置密码（留空则不修改）', 'zxwMPassword', '', 'password') +
    '<div class="zxw-field"><label>角色</label><select id="zxwMRole"><option value="user">普通用户</option><option value="admin">管理员</option></select></div>';
  if (!isNew) {
    zxwAuthRequest('/api/admin/user/list?page=1&pageSize=50').then(function (result) {
      if (!result || result.code !== 0) return;
      var u = result.data.list.find(function (x) { return x.zxw_id === id; });
      if (!u) return;
      document.getElementById('zxwMUsername').value = u.zxw_username;
      document.getElementById('zxwMNickname').value = u.zxw_nickname;
      document.getElementById('zxwMRole').value = u.zxw_role;
    });
  }
  zxwOpenModal(isNew ? '新增用户' : '编辑用户 #' + id, body, 'user', isNew ? 'create' : 'edit', id);
}

// 提交模态框
function zxwSubmitModal() {
  function gv(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }

  if (zxwModalEntity === 'hotel') {
    var hotelData = {
      name: gv('zxwMName'), city: gv('zxwMCity'), category: gv('zxwMCat'),
      price: Number(gv('zxwMPrice')), rating: Number(gv('zxwMRating')),
      image: gv('zxwMImage'), address: gv('zxwMAddress'), description: gv('zxwMDesc')
    };
    if (!hotelData.name || !hotelData.city || !hotelData.price) { alert('名称、城市、价格不能为空'); return; }
    var hotelUrl = zxwModalMode === 'create' ? '/api/admin/hotel' : '/api/admin/hotel/' + zxwModalId;
    var hotelMethod = zxwModalMode === 'create' ? 'POST' : 'PUT';
    zxwAuthRequest(hotelUrl, { method: hotelMethod, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(hotelData) })
      .then(function (r) { console.log('酒店保存：', r); if (r && r.code === 0) { zxwCloseModal(); zxwLoadAdminHotel(); } else if (r) alert(r.msg); });
  }

  if (zxwModalEntity === 'post') {
    var postData = {
      title: gv('zxwMTitle'), content: gv('zxwMContent'),
      userId: Number(gv('zxwMUserId')), likes: Number(gv('zxwMLikes'))
    };
    if (!postData.title || !postData.content) { alert('标题和内容不能为空'); return; }
    var postUrl = zxwModalMode === 'create' ? '/api/admin/post' : '/api/admin/post/' + zxwModalId;
    var postMethod = zxwModalMode === 'create' ? 'POST' : 'PUT';
    zxwAuthRequest(postUrl, { method: postMethod, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(postData) })
      .then(function (r) { console.log('帖子保存：', r); if (r && r.code === 0) { zxwCloseModal(); zxwLoadAdminPost(); } else if (r) alert(r.msg); });
  }

  if (zxwModalEntity === 'user') {
    var userData = {
      username: gv('zxwMUsername'), nickname: gv('zxwMNickname'),
      password: gv('zxwMPassword'), role: gv('zxwMRole')
    };
    if (zxwModalMode === 'create' && (!userData.username || !userData.password)) { alert('用户名和密码不能为空'); return; }
    if (zxwModalMode === 'create' && userData.password.length < 6) { alert('密码至少 6 位'); return; }
    var userUrl = zxwModalMode === 'create' ? '/api/admin/user' : '/api/admin/user/' + zxwModalId;
    var userMethod = zxwModalMode === 'create' ? 'POST' : 'PUT';
    zxwAuthRequest(userUrl, { method: userMethod, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(userData) })
      .then(function (r) { console.log('用户保存：', r); if (r && r.code === 0) { zxwCloseModal(); zxwLoadAdminUser(); } else if (r) alert(r.msg); });
  }
}

// 点击遮罩关闭模态框
document.getElementById('zxwModalMask').addEventListener('click', function (e) {
  if (e.target === this) zxwCloseModal();
});

// 初始化：先加载仪表盘
zxwRenderHeaderUser();
zxwLoadDash();
