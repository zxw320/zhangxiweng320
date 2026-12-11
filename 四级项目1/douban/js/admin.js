/* ============================================================
   豆瓣书影音后台管理页 · 交互脚本
   姓名：张曦文 | 学号：24002120320 | 时间：2026-12-08 | 大模型：Kimi-K3
   ============================================================ */

// 通用 fetch 请求本地 mock 数据
async function zxw_fetchJSON(url) {
  try {
    var resp = await fetch(url);
    var json = await resp.json();
    return json.data;
  } catch (e) {
    return null;
  }
}

// 侧边栏视图切换：点击菜单切换右侧面板与标题
function zxw_initMenu() {
  var items = document.querySelectorAll('.zxw_menuItem[data-view]');
  var titles = { dashboard: '数据看板', content: '内容管理', comment: '评论审核', user: '用户管理' };
  for (var i = 0; i < items.length; i++) {
    items[i].addEventListener('click', function (e) {
      e.preventDefault();
      var view = this.getAttribute('data-view');
      for (var j = 0; j < items.length; j++) items[j].classList.remove('zxw_menuOn');
      this.classList.add('zxw_menuOn');
      var views = document.querySelectorAll('.zxw_view');
      for (var k = 0; k < views.length; k++) views[k].classList.remove('zxw_viewOn');
      document.getElementById('zxw_view_' + view).classList.add('zxw_viewOn');
      document.getElementById('zxw_pageTitle').textContent = titles[view];
    });
  }
}

// 渲染数据看板统计卡片
async function zxw_renderStats() {
  var data = await zxw_fetchJSON('data/zxw-stats.json');
  if (!data) return;
  var wrap = document.getElementById('zxw_statGrid');
  var html = '';
  for (var i = 0; i < data.stats.length; i++) {
    var s = data.stats[i];
    var down = s.trend.indexOf('-') === 0 ? ' zxw_down' : '';
    html += '<div class="zxw_statCard"><h3>' + s.title + '</h3>'
      + '<div class="zxw_statValue">' + s.value + '</div>'
      + '<div class="zxw_statTrend' + down + '">较昨日 ' + s.trend + '</div></div>';
  }
  wrap.innerHTML = html;

  // 动态列表用内容数据生成
  var cdata = await zxw_fetchJSON('data/zxw-contents.json');
  if (cdata) {
    var alist = document.getElementById('zxw_activityList');
    var ah = '';
    for (var j = 0; j < cdata.list.length; j++) {
      var c = cdata.list[j];
      ah += '<p>「<b>' + c.title + '</b>」（' + c.type + '）' + (c.status === '待审核' ? '正在等待审核' : '已发布上线') + '</p>';
    }
    alist.innerHTML = ah;
  }
}

// 渲染内容管理表格
async function zxw_renderContents() {
  var data = await zxw_fetchJSON('data/zxw-contents.json');
  if (!data) return;
  window.zxw_contents = data.list;
  zxw_drawContents(data.list);
}

// 根据过滤后的列表绘制内容表格
function zxw_drawContents(list) {
  var tbody = document.getElementById('zxw_contentTbody');
  if (!list.length) { tbody.innerHTML = '<tr><td colspan="7" class="zxw_loading">暂无匹配数据</td></tr>'; return; }
  var html = '';
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var badge = c.status === '待审核'
      ? '<span class="zxw_badge zxw_badgeOrange">待审核</span>'
      : '<span class="zxw_badge zxw_badgeGreen">已上线</span>';
    html += '<tr><td>' + c.id + '</td><td>' + c.title + '</td><td>' + c.type + '</td>'
      + '<td>' + (c.rating ? c.rating.toFixed(1) : '—') + '</td><td>' + badge + '</td><td>' + c.date + '</td>'
      + '<td><button class="zxw_opBtn zxw_opGreen" onclick="zxw_toggleStatus(' + c.id + ')">审核</button>'
      + '<button class="zxw_opBtn zxw_opRed" onclick="zxw_deleteContent(' + c.id + ')">删除</button></td></tr>';
  }
  tbody.innerHTML = html;
}

// 内容：审核切换状态
function zxw_toggleStatus(id) {
  for (var i = 0; i < window.zxw_contents.length; i++) {
    if (window.zxw_contents[i].id === id) {
      window.zxw_contents[i].status = window.zxw_contents[i].status === '待审核' ? '已上线' : '待审核';
    }
  }
  zxw_drawContents(window.zxw_contents);
}

// 内容：删除
function zxw_deleteContent(id) {
  window.zxw_contents = window.zxw_contents.filter(function (c) { return c.id !== id; });
  zxw_drawContents(window.zxw_contents);
}

// 内容：搜索过滤
function zxw_initContentSearch() {
  var input = document.getElementById('zxw_contentSearch');
  input.addEventListener('input', function () {
    var kw = this.value.trim();
    var filtered = window.zxw_contents.filter(function (c) {
      return c.title.indexOf(kw) !== -1;
    });
    zxw_drawContents(filtered);
  });
  // 新增按钮：弹出简易录入
  document.getElementById('zxw_contentAdd').addEventListener('click', function () {
    var title = prompt('请输入新增内容标题：');
    if (!title) return;
    var newId = window.zxw_contents.length
      ? Math.max.apply(null, window.zxw_contents.map(function (c) { return c.id; })) + 1
      : 1;
    window.zxw_contents.push({
      id: newId, title: title, type: '未分类', rating: 0,
      status: '待审核', date: new Date().toISOString().slice(0, 10)
    });
    zxw_drawContents(window.zxw_contents);
  });
}

// 渲染评论审核表格
async function zxw_renderComments() {
  var data = await zxw_fetchJSON('data/zxw-comments.json');
  if (!data) return;
  // 待审核优先置顶
  window.zxw_comments = data.list.slice().sort(function (a, b) {
    return (a.status === '待审核' ? 0 : 1) - (b.status === '待审核' ? 0 : 1);
  });
  zxw_drawComments(window.zxw_comments);
}

// 绘制评论表格
function zxw_drawComments(list) {
  var tbody = document.getElementById('zxw_commentTbody');
  var html = '';
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var badge = c.status === '待审核'
      ? '<span class="zxw_badge zxw_badgeOrange">待审核</span>'
      : '<span class="zxw_badge zxw_badgeGreen">已通过</span>';
    html += '<tr><td>' + c.id + '</td><td>' + c.user + '</td><td>' + c.content + '</td>'
      + '<td>' + c.time + '</td><td>' + badge + '</td>'
      + '<td><button class="zxw_opBtn zxw_opGreen" onclick="zxw_approveComment(' + c.id + ')">通过</button>'
      + '<button class="zxw_opBtn zxw_opRed" onclick="zxw_deleteComment(' + c.id + ')">删除</button></td></tr>';
  }
  tbody.innerHTML = html;
}

// 评论：通过审核
function zxw_approveComment(id) {
  for (var i = 0; i < window.zxw_comments.length; i++) {
    if (window.zxw_comments[i].id === id) window.zxw_comments[i].status = '已通过';
  }
  window.zxw_comments = window.zxw_comments.sort(function (a, b) {
    return (a.status === '待审核' ? 0 : 1) - (b.status === '待审核' ? 0 : 1);
  });
  zxw_drawComments(window.zxw_comments);
}

// 评论：删除
function zxw_deleteComment(id) {
  window.zxw_comments = window.zxw_comments.filter(function (c) { return c.id !== id; });
  zxw_drawComments(window.zxw_comments);
}

// 渲染用户管理表格
async function zxw_renderUsers() {
  var data = await zxw_fetchJSON('data/zxw-users.json');
  if (!data) return;
  var tbody = document.getElementById('zxw_userTbody');
  var html = '';
  for (var i = 0; i < data.list.length; i++) {
    var u = data.list[i];
    html += '<tr><td>' + u.id + '</td><td>' + u.name + '</td><td>' + u.phone + '</td>'
      + '<td>' + u.region + '</td><td>' + u.level + '</td><td>' + u.joined + '</td>'
      + '<td><button class="zxw_opBtn zxw_opGray" onclick="zxw_banUser(this)">封禁</button></td></tr>';
  }
  tbody.innerHTML = html;
}

// 用户：封禁（演示行内状态切换）
function zxw_banUser(btn) {
  var row = btn.parentNode.parentNode;
  var name = row.children[1].textContent;
  btn.textContent = '已封禁';
  btn.classList.remove('zxw_opGray');
  btn.classList.add('zxw_opRed');
  alert('用户「' + name + '」已被封禁');
}

// 侧边栏折叠：切换状态并写入 localStorage 记忆
function zxw_initCollapse() {
  var btn = document.getElementById('zxw_collapseBtn');
  var side = document.getElementById('zxw_sidebar');
  // 读取记忆状态
  if (localStorage.getItem('zxw_admin_sideClosed') === '1') {
    side.classList.add('zxw_sideClosed');
    btn.setAttribute('aria-expanded', 'false');
  }
  btn.addEventListener('click', function () {
    var closed = side.classList.toggle('zxw_sideClosed');
    btn.setAttribute('aria-expanded', String(!closed));
    localStorage.setItem('zxw_admin_sideClosed', closed ? '1' : '0');
  });
}

// 页面初始化入口
function zxw_adminInit() {
  zxw_initMenu();
  zxw_initCollapse();
  zxw_renderStats();
  zxw_renderContents();
  zxw_initContentSearch();
  zxw_renderComments();
  zxw_renderUsers();
}

document.addEventListener('DOMContentLoaded', zxw_adminInit);
