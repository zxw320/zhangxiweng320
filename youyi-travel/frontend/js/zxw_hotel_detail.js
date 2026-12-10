/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：酒店详情页脚本：解析 URL ?id= 请求详情接口并渲染
*/
(function () {
  var id = new URLSearchParams(location.search).get('id');
  console.log('详情页酒店 id：', id);
  if (!id) {
    alert('缺少酒店参数，即将返回列表页');
    location.href = 'hotel-list.html';
    return;
  }
  zxwRequest('/api/hotel/detail?id=' + id).then(function (result) {
    console.log('酒店详情返回：', result);
    if (!result || result.code !== 0) {
      alert((result && result.msg) || '加载失败');
      location.href = 'hotel-list.html';
      return;
    }
    var h = result.data;
    document.title = h.zxw_name + ' - 逸游旅行';
    document.getElementById('zxwCoverImg').src = zxwResUrl(h.zxw_image);
    document.getElementById('zxwName').textContent = h.zxw_name;
    document.getElementById('zxwAddress').textContent = '地址：' + h.zxw_address;
    document.getElementById('zxwPrice').innerHTML = '¥' + h.zxw_price + '<small>/晚</small>';
    document.getElementById('zxwRating').textContent = '★ ' + h.zxw_rating;
    document.getElementById('zxwCity').textContent = h.zxw_city;
    document.getElementById('zxwCategory').textContent = h.zxw_category;
    document.getElementById('zxwScore').textContent = '★★★★★ ' + h.zxw_rating + ' 分';
    document.getElementById('zxwDesc').textContent = h.zxw_description;
    document.getElementById('zxwTags').innerHTML =
      '<span class="zxw-tag">' + zxwEscape(h.zxw_city) + '</span>' +
      '<span class="zxw-tag">' + zxwEscape(h.zxw_category) + '</span>' +
      '<span class="zxw-tag">评分 ' + h.zxw_rating + '</span>';
  });
})();

// 预订按钮（演示）
function zxwBook() {
  var user = zxwGetUser();
  var el = document.getElementById('zxwBookAlert');
  if (!user || !zxwGetToken()) {
    el.textContent = '请先登录后再预订，即将跳转登录页…';
    el.className = 'zxw-alert zxw-err';
    setTimeout(function () { location.href = 'login.html'; }, 900);
    return;
  }
  console.log('预订成功（演示）：', user.nickname);
  el.textContent = '预订成功（演示）！' + user.nickname + ' 已加入行程清单，可前往"行程"页查看。';
  el.className = 'zxw-alert zxw-ok';
}

zxwRenderHeaderUser();
