// 姓名：张曦文 | 学号：24002120320 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
// 说明：科技新闻列表页逻辑，fetch 调用 /api/news 并渲染新闻列表

(function () {
  'use strict';

  var zxwListBox = document.getElementById('zxwNewsList');
  var zxwStateNode = document.getElementById('zxwNewsState');
  var zxwCountNode = document.getElementById('zxwNewsCount');

  // 后端未启动时展示的内置示例数据
  var zxwFallbackList = [
    { title: '浏览器原生能力持续增强，前端交互有了更多可能', summary: '从视图过渡到本地存储，越来越多能力可以直接在浏览器中完成。', source: '前端观察', publish_time: '2026-11-05' },
    { title: '容器查询在响应式布局中的实践', summary: '相比媒体查询，容器查询可以让组件根据自身宽度自适应，适合卡片式布局。', source: 'CSS 笔记', publish_time: '2026-11-01' },
    { title: '从事件流理解冒泡、捕获与事件委托', summary: '合理使用事件委托可以减少监听器数量，并让动态列表的交互更易维护。', source: 'JS 课堂', publish_time: '2026-10-25' },
    { title: '用 SVG Symbol 管理页面图标', summary: 'Symbol 与 use 的组合可以复用图标定义，同时保持清晰的页面结构。', source: '图标实践', publish_time: '2026-10-22' },
    { title: '移动端触摸事件的常见组合', summary: 'toustart、touchmove、touchend 配合手势判断，可以完成滑动与缩放等交互。', source: '移动端笔记', publish_time: '2026-10-18' },
    { title: '从 fetch 到渲染：一次完整的数据请求', summary: '请求、解析、异常处理与 DOM 渲染，是前端数据展示的四个基本环节。', source: '项目记录', publish_time: '2026-10-12' }
  ];

  if (!zxwListBox) {
    return;
  }

  function zxwUseFallback(zxwMessage) {
    zxwRenderList(zxwFallbackList);
    zxwCountNode.textContent = '示例 ' + zxwFallbackList.length + ' 条';
    zxwShowState('empty', zxwMessage);
  }

  // 序号补零，如 1 -> 01
  function zxwFormatIndex(zxwIndex) {
    return zxwIndex < 10 ? '0' + zxwIndex : String(zxwIndex);
  }

  function zxwShowState(zxwState, zxwMessage) {
    zxwStateNode.dataset.state = zxwState;
    zxwStateNode.textContent = zxwMessage;
    zxwStateNode.hidden = false;
  }

  // 创建单条新闻节点，统一使用 textContent 防止 XSS
  function zxwCreateItem(zxwNews, zxwIndex) {
    var zxwItem = document.createElement('article');
    zxwItem.className = 'zxw_news_item';
    zxwItem.style.animationDelay = Math.min(zxwIndex * 0.05, 0.5) + 's';

    var zxwHead = document.createElement('div');
    zxwHead.className = 'zxw_news_item_head';

    var zxwIndexNode = document.createElement('span');
    zxwIndexNode.className = 'zxw_news_index';
    zxwIndexNode.textContent = zxwFormatIndex(zxwIndex + 1);

    var zxwTitle = document.createElement('h3');
    zxwTitle.className = 'zxw_news_item_title';
    zxwTitle.textContent = zxwNews.title || '无标题';

    zxwHead.appendChild(zxwIndexNode);
    zxwHead.appendChild(zxwTitle);

    var zxwSummary = document.createElement('p');
    zxwSummary.className = 'zxw_news_item_summary';
    zxwSummary.textContent = zxwNews.summary || '暂无摘要';

    var zxwMeta = document.createElement('div');
    zxwMeta.className = 'zxw_news_item_meta';

    var zxwSource = document.createElement('span');
    zxwSource.className = 'zxw_news_source';
    zxwSource.textContent = zxwNews.source || '未知来源';

    var zxwTime = document.createElement('span');
    zxwTime.className = 'zxw_news_time';
    zxwTime.textContent = zxwNews.publish_time || '-';

    zxwMeta.appendChild(zxwSource);
    zxwMeta.appendChild(zxwTime);

    zxwItem.appendChild(zxwHead);
    zxwItem.appendChild(zxwSummary);
    zxwItem.appendChild(zxwMeta);

    return zxwItem;
  }

  function zxwRenderList(zxwList) {
    zxwListBox.innerHTML = '';

    if (!zxwList.length) {
      zxwShowState('empty', '暂无新闻数据，请先向 zxw_news 表插入数据');
      zxwCountNode.textContent = '共 0 条';
      return;
    }

    zxwStateNode.hidden = true;

    var zxwFragment = document.createDocumentFragment();

    for (var zxwI = 0; zxwI < zxwList.length; zxwI += 1) {
      zxwFragment.appendChild(zxwCreateItem(zxwList[zxwI], zxwI));
    }

    zxwListBox.appendChild(zxwFragment);
    zxwCountNode.textContent = '共 ' + zxwList.length + ' 条';
  }

  // 请求接口并渲染
  function zxwLoadNews() {
    window.fetch('/api/news', { cache: 'no-store' })
      .then(function (zxwResponse) {
        return zxwResponse.json();
      })
      .then(function (zxwResult) {
        console.log('[zxw] /api/news 返回数据：', zxwResult);

        if (zxwResult.code !== 0) {
          console.error('[zxw] 获取新闻列表失败：', zxwResult);
          zxwUseFallback('后端未返回数据，当前展示内置示例资讯');
          return;
        }

        zxwRenderList((zxwResult.data && zxwResult.data.zxwList) || []);
      })
      .catch(function (zxwError) {
        console.error('[zxw] 请求 /api/news 失败：', zxwError);
        zxwUseFallback('后端未启动，当前展示内置示例资讯');
      });
  }

  zxwLoadNews();
})();
