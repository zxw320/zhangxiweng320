// 菜鸟驿站 - 页面逻辑（原生 JavaScript，无框架）
(function () {
  var state = {
    stations: [],
    packages: [],
    notices: [],
    keyword: ""
  };

  var $ = function (id) { return document.getElementById(id); };

  // ===== 工具 =====
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function formatDate(iso) {
    var d = new Date(iso);
    var pad = function (n) { return n < 10 ? "0" + n : n; };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
      " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  // ===== Tab 切换 =====
  function switchTab(name) {
    ["stations", "packages", "notices"].forEach(function (t) {
      $("tab-" + t).classList.toggle("hidden", t !== name);
    });
    document.querySelectorAll(".tab-link").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === name);
    });
  }
  $("navTabs").addEventListener("click", function (e) {
    var btn = e.target.closest(".tab-link");
    if (btn) switchTab(btn.dataset.tab);
  });

  // ===== 驿站网点 =====
  function renderStations() {
    var html = "";
    state.stations.forEach(function (s) {
      html +=
        '<div class="station-card">' +
        '<div class="station-name">' + escapeHtml(s.name) +
        '<span class="station-badge">营业中</span></div>' +
        '<div class="station-row"><span class="row-label">地址：</span><span>' + escapeHtml(s.address) + "</span></div>" +
        '<div class="station-row"><span class="row-label">电话：</span><span>' + escapeHtml(s.phone) + "</span></div>" +
        '<div class="station-row"><span class="row-label">营业：</span><span>' + escapeHtml(s.open_hours) + "</span></div>" +
        "</div>";
    });
    $("stationList").innerHTML = html || '<div class="empty-tip">暂无驿站数据</div>';
  }

  // ===== 包裹查询 =====
  function filterPackages() {
    if (!state.keyword) return state.packages;
    var kw = state.keyword.toLowerCase();
    return state.packages.filter(function (p) {
      return (
        p.tracking_no.toLowerCase().replace(/\s/g, "").indexOf(kw.replace(/\s/g, "")) > -1 ||
        p.recipient.toLowerCase().indexOf(kw) > -1 ||
        p.phone_tail.indexOf(kw) > -1
      );
    });
  }

  function renderPackages() {
    var list = filterPackages();
    $("pkgEmpty").classList.toggle("hidden", list.length > 0);
    var html = "";
    list.forEach(function (p) {
      html +=
        "<tr>" +
        "<td>" + escapeHtml(p.tracking_no) + "</td>" +
        "<td>" + escapeHtml(p.company) + "</td>" +
        "<td>" + escapeHtml(p.recipient) + "</td>" +
        "<td>" + escapeHtml("* * * * " + p.phone_tail) + "</td>" +
        "<td>" + escapeHtml(p.stations ? p.stations.name : "-") + "</td>" +
        "<td>" + escapeHtml(p.shelf_code) + "</td>" +
        '<td><span class="status-tag status-' + escapeHtml(p.status) + '">' + escapeHtml(p.status) + "</span></td>" +
        "<td>" + formatDate(p.arrived_at) + "</td>" +
        "</tr>";
    });
    $("pkgTableBody").innerHTML = html;
  }

  $("pkgSearchBtn").addEventListener("click", function () {
    state.keyword = $("pkgSearch").value.trim();
    renderPackages();
  });
  $("pkgSearch").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      state.keyword = e.target.value.trim();
      renderPackages();
    }
  });

  // ===== 公告通知 =====
  function renderNotices() {
    var html = "";
    state.notices.forEach(function (n) {
      html +=
        '<div class="notice-card">' +
        '<div class="notice-head">' +
        (n.is_pinned ? '<span class="pin-tag">置顶</span>' : "") +
        '<span class="notice-title">' + escapeHtml(n.title) + "</span>" +
        (n.stations ? '<span class="station-tag">' + escapeHtml(n.stations.name) + "</span>" : '<span class="station-tag">全平台</span>') +
        "</div>" +
        '<div class="notice-content">' + escapeHtml(n.content) + "</div>" +
        '<div class="notice-meta"><span>发布人：' + escapeHtml(n.publisher) + "</span><span>" +
        formatDate(n.created_at) + "</span></div>" +
        "</div>";
    });
    $("noticeList").innerHTML = html || '<div class="empty-tip">暂无公告</div>';
  }

  // ===== 初始化 =====
  Promise.all([api.getStations(), api.getPackages(), api.getNotices()])
    .then(function (results) {
      state.stations = results[0];
      state.packages = results[1];
      state.notices = results[2];
      renderStations();
      renderPackages();
      renderNotices();
    })
    .catch(function (e) {
      document.querySelector(".container").innerHTML =
        '<div class="error-tip">数据加载失败：' + escapeHtml(e.message) + "</div>";
    });
})();
