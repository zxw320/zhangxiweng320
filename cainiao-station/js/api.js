// Supabase REST API 封装（原生 fetch，无第三方库）
(function () {
  var BASE = window.SUPABASE_URL + "/rest/v1";
  var HEADERS = {
    apikey: window.SUPABASE_ANON_KEY,
    Authorization: "Bearer " + window.SUPABASE_ANON_KEY
  };

  function get(table, querystring) {
    var url = BASE + "/" + table + (querystring ? "?" + querystring : "");
    return fetch(url, { headers: HEADERS }).then(function (res) {
      if (!res.ok) throw new Error("API " + res.status + ": " + res.statusText);
      return res.json();
    });
  }

  window.api = {
    // 驿站网点列表
    getStations: function () {
      return get("stations", "select=id,name,address,phone,open_hours&order=id.asc");
    },
    // 包裹列表（联查所属驿站名称）
    getPackages: function () {
      return get(
        "packages",
        "select=id,tracking_no,recipient,phone_tail,company,status,shelf_code,arrived_at,stations(name)" +
          "&order=arrived_at.desc"
      );
    },
    // 公告列表：置顶优先，其余按时间倒序
    getNotices: function () {
      return get(
        "notices",
        "select=id,title,content,publisher,is_pinned,created_at,stations(name)" +
          "&order=is_pinned.desc,created_at.desc"
      );
    }
  };
})();
