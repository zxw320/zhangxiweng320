// 姓名：张曦文 | 学号：24002120320 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
// 说明：图文列表页逻辑，fetch 调用 /api/gallery，渲染“上图下文”网格卡片；
//       图片加载失败时移除图片，显示渐变占位色块，避免出现破图图标。

(function () {
  'use strict';

  var zxwGrid = document.getElementById('zxwGalleryGrid');
  var zxwStateNode = document.getElementById('zxwGalleryState');
  var zxwCountNode = document.getElementById('zxwGalleryCount');

  // 占位色块配色，按卡片序号循环使用
  var zxwPalette = [
    'linear-gradient(135deg, #1e3a8a, #7c3aed)',
    'linear-gradient(135deg, #0f766e, #0ea5e9)',
    'linear-gradient(135deg, #7c2d12, #be123c)',
    'linear-gradient(135deg, #312e81, #0e7490)',
    'linear-gradient(135deg, #14532d, #65a30d)',
    'linear-gradient(135deg, #581c87, #db2777)'
  ];

  // 后端未启动时展示的内置示例数据
  var zxwFallbackList = [
    { title: '星轨长曝光', description: '在郊外连续曝光四十分钟，记录星空缓慢移动的轨迹。', category: '星空' },
    { title: '城市夜景', description: '雨后的街道反射霓虹灯光，冷暖色温形成对比。', category: '城市' },
    { title: '山海之间', description: '清晨薄雾中的海岸线，远处山体层层退远。', category: '风景' },
    { title: '光绘实验', description: '用长时间曝光和移动光源绘制抽象光带。', category: '实验' },
    { title: '建筑几何', description: '仰拍高楼立面，重复线条构成秩序感。', category: '建筑' },
    { title: '一日之始', description: '日出前的天空由深蓝过渡到橙红。', category: '自然' }
  ];

  if (!zxwGrid) {
    return;
  }

  function zxwUseFallback(zxwMessage) {
    zxwRenderList(zxwFallbackList);
    zxwCountNode.textContent = '示例 ' + zxwFallbackList.length + ' 张';
    zxwShowState('empty', zxwMessage);
  }

  function zxwShowState(zxwState, zxwMessage) {
    zxwStateNode.dataset.state = zxwState;
    zxwStateNode.textContent = zxwMessage;
    zxwStateNode.hidden = false;
  }

  // 图片加载失败时隐藏图片，露出底层的占位色块
  function zxwCreateThumb(zxwItem, zxwIndex) {
    var zxwThumb = document.createElement('div');
    zxwThumb.className = 'zxw_gallery_thumb';
    zxwThumb.style.background = zxwPalette[zxwIndex % zxwPalette.length];

    var zxwFallback = document.createElement('div');
    zxwFallback.className = 'zxw_gallery_fallback';
    zxwFallback.appendChild(document.createTextNode(zxwItem.category || '图片加载失败'));

    var zxwImg = document.createElement('img');
    zxwImg.className = 'zxw_gallery_img';
    zxwImg.alt = zxwItem.title || '图文图片';
    zxwImg.loading = 'lazy';
    zxwImg.decoding = 'async';

    zxwImg.addEventListener('error', function () {
      zxwImg.remove();
    });

    zxwImg.src = zxwItem.img_url || '';

    // 图片覆盖在占位色块之上，正常情况下展示图片
    zxwThumb.appendChild(zxwFallback);
    zxwThumb.appendChild(zxwImg);

    if (zxwItem.category) {
      var zxwTag = document.createElement('span');
      zxwTag.className = 'zxw_gallery_tag';
      zxwTag.textContent = zxwItem.category;
      zxwThumb.appendChild(zxwTag);
    }

    return zxwThumb;
  }

  function zxwCreateCard(zxwItem, zxwIndex) {
    var zxwCard = document.createElement('article');
    zxwCard.className = 'zxw_gallery_card';
    zxwCard.style.animationDelay = Math.min(zxwIndex * 0.05, 0.5) + 's';

    var zxwBody = document.createElement('div');
    zxwBody.className = 'zxw_gallery_body';

    var zxwTitle = document.createElement('h3');
    zxwTitle.className = 'zxw_gallery_title';
    zxwTitle.textContent = zxwItem.title || '无标题';

    var zxwDesc = document.createElement('p');
    zxwDesc.className = 'zxw_gallery_desc';
    zxwDesc.textContent = zxwItem.description || '暂无描述';

    zxwBody.appendChild(zxwTitle);
    zxwBody.appendChild(zxwDesc);

    zxwCard.appendChild(zxwCreateThumb(zxwItem, zxwIndex));
    zxwCard.appendChild(zxwBody);

    return zxwCard;
  }

  function zxwRenderList(zxwList) {
    zxwGrid.innerHTML = '';

    if (!zxwList.length) {
      zxwShowState('empty', '暂无图文数据，请先向 zxw_gallery 表插入数据');
      zxwCountNode.textContent = '共 0 张';
      return;
    }

    zxwStateNode.hidden = true;

    var zxwFragment = document.createDocumentFragment();

    for (var zxwI = 0; zxwI < zxwList.length; zxwI += 1) {
      zxwFragment.appendChild(zxwCreateCard(zxwList[zxwI], zxwI));
    }

    zxwGrid.appendChild(zxwFragment);
    zxwCountNode.textContent = '共 ' + zxwList.length + ' 张';
  }

  // 请求接口并渲染
  function zxwLoadGallery() {
    window.fetch('/api/gallery', { cache: 'no-store' })
      .then(function (zxwResponse) {
        return zxwResponse.json();
      })
      .then(function (zxwResult) {
        console.log('[zxw] /api/gallery 返回数据：', zxwResult);

        if (zxwResult.code !== 0) {
          console.error('[zxw] 获取图文列表失败：', zxwResult);
          zxwUseFallback('后端未返回数据，当前展示内置示例图库');
          return;
        }

        zxwRenderList((zxwResult.data && zxwResult.data.zxwList) || []);
      })
      .catch(function (zxwError) {
        console.error('[zxw] 请求 /api/gallery 失败：', zxwError);
        zxwUseFallback('后端未启动，当前展示内置示例图库');
      });
  }

  zxwLoadGallery();
})();
