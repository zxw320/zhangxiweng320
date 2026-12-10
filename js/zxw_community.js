/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：社区页脚本（携程风格）：帖子列表/关键词搜索（真实接口 /api/post/list）、
        点赞动效（POST /api/post/like/:id）、发布新帖弹层（需登录）
*/

// 本地演示帖子数据：直接双击打开页面（file://，无后端接口）时兜底使用
var zxwDemoPosts = [
  { zxw_id: 1, zxw_title: '住进南京博物院航空航天大学亚朵酒店，这次体验比预期更舒服', zxw_content: '这次入住南京博物院航空航天大学亚朵酒店，整体感受比预期更舒服。', zxw_nickname: '旅见种草', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/hotel-lobby.jpg', zxw_likes: 128, zxw_created_at: '2026-12-08' },
  { zxw_id: 2, zxw_title: '西湖一日游全攻略：断桥残雪到雷峰夕照的完美路线', zxw_content: '从断桥残雪出发，沿白堤漫步，中午楼外楼用餐，下午雷峰塔看夕照。', zxw_nickname: '特特爱旅游', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/water-town.jpg', zxw_likes: 86, zxw_created_at: '2026-12-08' },
  { zxw_id: 3, zxw_title: '三亚五天四晚亲子游：海棠湾酒店扎堆，遛娃太省心了', zxw_content: '海棠湾的亲子酒店性价比很高，酒店泳池+私人沙滩就能玩两天。', zxw_nickname: '海边小风', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/beach-coast.jpg', zxw_likes: 64, zxw_created_at: '2026-12-07' }
];

function zxwToggleSearch() {
  var input = document.getElementById('zxwKeyword');
  input.classList.toggle('zxw-show');
  if (input.classList.contains('zxw-show')) input.focus();
  console.log('社区搜索框展开：', input.classList.contains('zxw-show'));
}
function zxwSearchKey(e) {
  if (e.key === 'Enter') zxwLoadPosts();
}

function zxwTogglePublish() {
  var card = document.getElementById('zxwPublishCard');
  card.classList.toggle('zxw-show');
  console.log('发布弹层展开：', card.classList.contains('zxw-show'));
}

// ===== 加载帖子列表（真实接口） =====
function zxwLoadPosts() {
  var kwEl = document.getElementById('zxwKeyword');
  var kw = kwEl ? kwEl.value.trim() : '';
  var url = '/api/post/list?page=1&pageSize=8' + (kw ? '&keyword=' + encodeURIComponent(kw) : '');
  zxwRequest(url).then(function (result) {
    console.log('帖子列表返回：', result);
    var box = document.getElementById('zxwPostList');
    if (!result || result.code !== 0) {
      console.warn('帖子接口不可用（可能是直接双击打开页面），改用本地演示数据');
      result = { code: 0, data: { total: 3, list: zxwDemoPosts } };
    }
    var d = result.data;
    document.getElementById('zxwPostEnd').textContent = '已加载全部 · 共 ' + d.total + ' 篇';
    if (d.list.length === 0) {
      box.innerHTML = '<p class="zxw-loading-tip">暂无帖子，点击右下角 + 发布第一篇吧</p>';
      return;
    }
    var html = '';
    d.list.forEach(function (p) {
      var date = (p.zxw_created_at || '').slice(0, 10);
      html += '<div class="zxw-post-item">' +
        '<div class="zxw-post-head">' +
        '<img src="' + zxwResUrl(p.zxw_avatar) + '" alt="头像">' +
        '<div class="zxw-post-head-main"><b>' + zxwEscape(p.zxw_nickname) + '</b><span>' + date + ' · 旅行博主</span></div>' +
        '<button class="zxw-follow-btn" id="zxwFollow' + p.zxw_id + '" onclick="zxwFollow(' + p.zxw_id + ')">关注</button>' +
        '</div>' +
        '<h3 class="zxw-post-title">' + zxwEscape(p.zxw_title) + '</h3>' +
        '<p class="zxw-post-body">' + zxwEscape(p.zxw_content) + '</p>' +
        '<p class="zxw-post-loc"><span>📍</span> 位置与出行指南，见评论区置顶…</p>' +
        '<div class="zxw-post-imgs"><img src="' + zxwResUrl(p.zxw_image) + '" alt="配图" loading="lazy"></div>' +
        '<div class="zxw-post-comment-row">' +
        '<img src="' + zxwResUrl(p.zxw_avatar) + '" alt="我">' +
        '<input class="zxw-post-comment-input" placeholder="发表评论…" onkeydown="zxwCommentKey(event,' + p.zxw_id + ')">' +
        '<div class="zxw-post-acts">' +
        '<button class="zxw-like-btn" id="zxwLike' + p.zxw_id + '" onclick="zxwLike(' + p.zxw_id + ')">👍 ' + p.zxw_likes + '</button>' +
        '<button class="zxw-like-btn" onclick="zxwCommentFocus(' + p.zxw_id + ')">💬</button>' +
        '</div></div></div>';
    });
    box.innerHTML = html;
  });
}

// 关注按钮 JS 交互效果
function zxwFollow(id) {
  var btn = document.getElementById('zxwFollow' + id);
  var done = btn.classList.toggle('zxw-done');
  btn.textContent = done ? '已关注' : '关注';
  console.log('关注帖子作者：', id, '状态：', done ? '已关注' : '取消关注');
}

// 点赞（含 JS 弹跳动效）
function zxwLike(id) {
  zxwRequest('/api/post/like/' + id, { method: 'POST' }).then(function (result) {
    console.log('点赞返回：', result);
    if (!result || result.code !== 0) return;
    var btn = document.getElementById('zxwLike' + id);
    btn.classList.add('zxw-liked');
    btn.textContent = '👍 ' + result.data.likes;
  });
}

// 评论框交互：聚焦 / 回车提示
function zxwCommentFocus(id) {
  var inputs = document.querySelectorAll('.zxw-post-comment-input');
  if (inputs[id - 1]) inputs[id - 1].focus();
}
function zxwCommentKey(e, id) {
  if (e.key === 'Enter') {
    console.log('评论提交（演示）：帖子', id, '内容：', e.target.value);
    e.target.value = '';
    alert('评论功能演示：内容已输出到控制台');
  }
}

// ===== 发布帖子（需要登录） =====
function zxwSubmitPost() {
  var alertBox = document.getElementById('zxwPostAlert');
  if (!zxwGetUser() || !zxwGetToken()) {
    alertBox.textContent = '发布前请先登录，即将跳转…';
    alertBox.className = 'zxw-app-alert zxw-err';
    console.warn('未登录用户尝试发帖');
    setTimeout(function () { location.href = 'login.html'; }, 900);
    return;
  }
  var title = document.getElementById('zxwPostTitle').value.trim();
  var content = document.getElementById('zxwPostContent').value.trim();
  var image = document.getElementById('zxwPostImage').value;
  if (!title || !content) {
    alertBox.textContent = '标题和正文不能为空';
    alertBox.className = 'zxw-app-alert zxw-err';
    return;
  }
  zxwAuthRequest('/api/post/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title, content: content, image: image })
  }).then(function (result) {
    console.log('发布结果：', result);
    if (result && result.code === 0) {
      alertBox.textContent = '发布成功！';
      alertBox.className = 'zxw-app-alert zxw-ok';
      document.getElementById('zxwPostTitle').value = '';
      document.getElementById('zxwPostContent').value = '';
      setTimeout(function () {
        document.getElementById('zxwPublishCard').classList.remove('zxw-show');
        zxwLoadPosts();
      }, 800);
    } else if (result) {
      alertBox.textContent = result.msg;
      alertBox.className = 'zxw-app-alert zxw-err';
    }
  });
}

zxwLoadPosts();
