/**
 * 新闻中心 Tab 选项卡组件
 * 用法：initTabs('#newsTabs')
 */
function initTabs(selector) {
  var root = document.querySelector(selector);
  if (!root) return;

  var buttons = Array.prototype.slice.call(root.querySelectorAll('.tab-btn'));
  var panels = Array.prototype.slice.call(root.querySelectorAll('.tab-panel'));

  function activate(targetId) {
    buttons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-target') === targetId);
    });
    panels.forEach(function (panel) {
      panel.classList.toggle('active', panel.id === targetId);
    });
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activate(btn.getAttribute('data-target'));
    });
  });

  var initial = buttons.filter(function (btn) {
    return btn.classList.contains('active');
  })[0] || buttons[0];

  if (initial) activate(initial.getAttribute('data-target'));
}
