/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：酒店列表页脚本：搜索/筛选/分页，支持 URL 参数带入（keyword/city）
*/
var zxwPage = 1;
var zxwPageSize = 6;

// 从 URL 读取初始条件
(function zxwInitFromUrl() {
  var qs = new URLSearchParams(location.search);
  if (qs.get('keyword')) document.getElementById('zxwKeyword').value = qs.get('keyword');
  zxwPage = parseInt(qs.get('page')) || 1;
})();

function zxwResetAndLoad() {
  zxwPage = 1;
  zxwLoadList();
}

function zxwClearFilter() {
  document.getElementById('zxwKeyword').value = '';
  document.getElementById('zxwCitySel').value = '';
  document.getElementById('zxwCatSel').value = '';
  zxwResetAndLoad();
}

function zxwGoPage(p) {
  zxwPage = p;
  zxwLoadList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function zxwLoadList() {
  var kw = document.getElementById('zxwKeyword').value.trim();
  var city = document.getElementById('zxwCitySel').value;
  var cat = document.getElementById('zxwCatSel').value;
  var url = '/api/hotel/list?page=' + zxwPage + '&pageSize=' + zxwPageSize +
    (kw ? '&keyword=' + encodeURIComponent(kw) : '') +
    (city ? '&city=' + encodeURIComponent(city) : '') +
    (cat ? '&category=' + encodeURIComponent(cat) : '');
  console.log('请求酒店列表：', url);

  zxwRequest(url).then(function (result) {
    console.log('酒店列表返回：', result);
    var grid = document.getElementById('zxwHotelGrid');
    if (!result || result.code !== 0) {
      grid.innerHTML = '<p style="color:#c93030">加载失败：' + ((result && result.msg) || '网络错误') + '</p>';
      return;
    }
    var d = result.data;
    if (d.list.length === 0) {
      grid.innerHTML = '<p style="color:#7b879b">没有找到符合条件的酒店，试试其他关键词吧</p>';
      zxwRenderPagination(d);
      return;
    }
    var html = '';
    d.list.forEach(function (h) {
      html += '<a class="zxw-card" href="hotel-detail.html?id=' + h.zxw_id + '">' +
        '<div class="zxw-card-img"><img src="' + zxwResUrl(h.zxw_image) + '" alt="' + zxwEscape(h.zxw_name) + '" loading="lazy"></div>' +
        '<div class="zxw-card-body">' +
        '<h3>' + zxwEscape(h.zxw_name) + '</h3>' +
        '<p class="zxw-card-desc">' + zxwEscape(h.zxw_description) + '</p>' +
        '<div class="zxw-tags"><span class="zxw-tag">' + zxwEscape(h.zxw_city) + '</span><span class="zxw-tag">' + zxwEscape(h.zxw_category) + '</span></div>' +
        '<div class="zxw-card-foot"><span class="zxw-price">¥' + h.zxw_price + '<small>/晚</small></span><span class="zxw-rating">★ ' + h.zxw_rating + '</span></div>' +
        '</div></a>';
    });
    grid.innerHTML = html;
    zxwRenderPagination(d);
  });
}

function zxwRenderPagination(d) {
  var box = document.getElementById('zxwPagination');
  if (d.totalPages <= 1) { box.innerHTML = '<span style="font-size:13px;color:#7b879b">共 ' + d.total + ' 家</span>'; return; }
  var html = '<button class="zxw-page-btn" onclick="zxwGoPage(1)">«</button>';
  for (var i = 1; i <= d.totalPages; i++) {
    html += '<button class="zxw-page-btn' + (i === zxwPage ? ' zxw-cur' : '') + '" onclick="zxwGoPage(' + i + ')">' + i + '</button>';
  }
  html += '<button class="zxw-page-btn" onclick="zxwGoPage(' + d.totalPages + ')">»</button>';
  box.innerHTML = html;
}

// 初始化：加载筛选栏选项 + 列表
zxwRequest('/api/hotel/categories').then(function (result) {
  if (!result || result.code !== 0) return;
  var citySel = document.getElementById('zxwCitySel');
  var catSel = document.getElementById('zxwCatSel');
  result.data.cities.forEach(function (c) {
    var init = new URLSearchParams(location.search).get('city');
    citySel.innerHTML += '<option value="' + c + '"' + (init === c ? ' selected' : '') + '>' + c + '</option>';
  });
  result.data.categories.forEach(function (c) {
    catSel.innerHTML += '<option value="' + c + '">' + c + '</option>';
  });
});
zxwLoadList();
zxwRenderHeaderUser();
