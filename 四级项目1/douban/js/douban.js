/* ============================================================
   手机端豆瓣书影音首页还原 · 交互脚本
   姓名：张曦文 | 学号：24002120320 | 时间：2026-12-08 | 大模型：Kimi-K3
   ============================================================ */

// 频道Tab切换：点击顶部频道，显示对应内容面板
function zxw_initChannelTabs() {
  var channels = document.querySelectorAll('.zxw_channel');
  var panels = document.querySelectorAll('.zxw_panel');
  for (var i = 0; i < channels.length; i++) {
    channels[i].addEventListener('click', function () {
      var target = this.getAttribute('data-panel');
      for (var j = 0; j < channels.length; j++) {
        channels[j].classList.remove('zxw_active');
        panels[j].classList.remove('zxw_active');
      }
      this.classList.add('zxw_active');
      document.getElementById('zxw_panel_' + target).classList.add('zxw_active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// 区块二级Tab切换（影院热映/豆瓣热门、热播新剧/热播综艺）
function zxw_initSectionTabs() {
  var heads = document.querySelectorAll('.zxw_sectionHead');
  for (var i = 0; i < heads.length; i++) {
    var tabs = heads[i].querySelectorAll('.zxw_sectionTab');
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].addEventListener('click', function () {
        var siblings = this.parentNode.querySelectorAll('.zxw_sectionTab');
        for (var k = 0; k < siblings.length; k++) siblings[k].classList.remove('zxw_active');
        this.classList.add('zxw_active');
      });
    }
  }
}

// 筛选chips单选（综合/国产剧…、全部/文学…）
function zxw_initChips() {
  var chipGroups = document.querySelectorAll('.zxw_chips, .zxw_subTabs');
  for (var g = 0; g < chipGroups.length; g++) {
    var items = chipGroups[g].querySelectorAll('.zxw_chip, .zxw_subTab');
    for (var i = 0; i < items.length; i++) {
      items[i].addEventListener('click', function () {
        var cls = this.classList.contains('zxw_chip') ? 'zxw_chipOn' : 'zxw_subOn';
        var sibs = this.parentNode.children;
        for (var j = 0; j < sibs.length; j++) sibs[j].classList.remove(cls);
        this.classList.add(cls);
      });
    }
  }
}

// 收藏心形按钮点击：♡+ 变 ♥+ 高亮
function zxw_initFav() {
  var favs = document.querySelectorAll('.zxw_fav');
  for (var i = 0; i < favs.length; i++) {
    favs[i].addEventListener('click', function (e) {
      e.stopPropagation();
      var on = this.classList.toggle('zxw_faved');
      this.textContent = on ? '♥+' : '♡+';
      this.style.background = on ? '#ff4757' : 'rgba(0,0,0,.35)';
    });
  }
}

// 底部Tabbar点击切换高亮
function zxw_initTabbar() {
  var tabs = document.querySelectorAll('.zxw_tabbar .zxw_tab');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove('zxw_tabOn');
      this.classList.add('zxw_tabOn');
    });
  }
}

// 页面可见区域注入作者信息条（若已存在则跳过，避免重复）
function zxw_injectAuthorBar() {
  if (document.querySelector('.zxw_authorBar')) return;
  var bar = document.createElement('div');
  bar.className = 'zxw_authorBar';
  bar.textContent = '姓名：张曦文 | 学号：24002120320 | 时间：2026-12-08 | 大模型：Kimi-K3 | 功能名称：手机端豆瓣书影音首页一比一还原';
  document.querySelector('.zxw_phone').appendChild(bar);
}

// 页面初始化入口
function zxw_init() {
  zxw_initChannelTabs();
  zxw_initSectionTabs();
  zxw_initChips();
  zxw_initFav();
  zxw_initTabbar();
  // zxw_injectAuthorBar(); // 用户要求删除作者信息条
}

document.addEventListener('DOMContentLoaded', zxw_init);
