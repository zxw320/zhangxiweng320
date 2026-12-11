// 姓名：张曦文 | 学号：24002120320 |
// 时间：2026-11-11 | 大模型：Kimi-K3
// 功能：大国重器光影展 —— Swiper 轮播课堂任务的实例初始化与效果切换

// 保存各演示区的 Swiper 实例，变量统一以 zxw 开头便于识别
var zxwMinimalSwiper = null;
var zxwPagerSwiper = null;
var zxwAutoSwiper = null;
var zxwEffectSwiper = null;
var zxwGallerySwiper = null;
// 当前演示四正在使用的切换效果
var zxwCurrentEffect = 'slide';
// 演示四幻灯片的原始 HTML 结构，切换效果时用于还原，避免循环克隆残留
var zxwEffectSlidesMarkup = '';
// creative 电影墙的卡片倾斜角度，由页面滑块实时调整
var zxwCreativeRotate = 26;

// 初始化演示一：最小可用轮播，不配置任何参数，也能拖动和触摸滑动
function zxwInitMinimalSwiper() {
  zxwMinimalSwiper = new Swiper('#zxwSw1', {});
}

// 初始化演示二：圆点分页器可点击 + 前后箭头导航 + 无缝循环
function zxwInitPagerSwiper() {
  zxwPagerSwiper = new Swiper('#zxwSw2', {
    loop: true,
    speed: 600,
    pagination: { el: '#zxwPag2', clickable: true },
    navigation: { nextEl: '#zxwNext2', prevEl: '#zxwPrev2' }
  });
}

// 初始化演示三：每 2.6 秒自动翻页，且用户手动拖动后自动播放不停止
function zxwInitAutoSwiper() {
  zxwAutoSwiper = new Swiper('#zxwSw3', {
    loop: true,
    autoplay: {
      delay: 2600,
      disableOnInteraction: false
    },
    speed: 700,
    pagination: { el: '#zxwPag3', clickable: true }
  });
}

// 根据效果名称返回对应的 Swiper 效果参数（含任务二新增的 creative 电影墙）
function zxwGetEffectOptions(zxwEffect) {
  var zxwOptions = { effect: zxwEffect };

  if (zxwEffect === 'cube') {
    zxwOptions.cubeEffect = { shadow: true, slideShadows: true };
  } else if (zxwEffect === 'coverflow') {
    zxwOptions.coverflowEffect = {
      rotate: 28,
      stretch: 0,
      depth: 160,
      modifier: 1,
      slideShadows: true
    };
  } else if (zxwEffect === 'flip') {
    zxwOptions.flipEffect = { slideShadows: true, limitRotation: true };
  } else if (zxwEffect === 'cards') {
    zxwOptions.cardsEffect = {
      perSlideOffset: 8,
      perSlideRotate: 3,
      rotate: true,
      slideShadows: true
    };
  } else if (zxwEffect === 'creative') {
    // 电影墙：上一张缩小左移带角度退场，下一张放大右移反向倾斜进场
    zxwOptions.creativeEffect = {
      prev: {
        translate: ['-38%', 0, -240],
        rotate: [0, zxwCreativeRotate, 0],
        scale: 0.72,
        opacity: 0.55
      },
      next: {
        translate: ['42%', 0, -240],
        rotate: [0, -Math.round(zxwCreativeRotate * 0.7), 0],
        scale: 0.86,
        opacity: 0.55
      }
    };
  }

  return zxwOptions;
}

// 重建演示四的轮播实例并应用指定切换效果（Swiper 不支持直接热改 effect）
function zxwRenderEffectSwiper(zxwEffect) {
  var zxwWrapper = document.querySelector('#zxwSw4 .swiper-wrapper');
  var zxwStartIndex = zxwEffectSwiper ? zxwEffectSwiper.realIndex : 0;

  if (zxwEffectSwiper) {
    zxwEffectSwiper.destroy(true, true);
    // 还原原始幻灯片结构，清除循环模式生成的克隆节点
    zxwWrapper.innerHTML = zxwEffectSlidesMarkup;
  }

  zxwEffectSwiper = new Swiper('#zxwSw4', Object.assign({
    loop: true,
    speed: 800,
    autoplay: {
      delay: 3200,
      disableOnInteraction: false
    },
    pagination: { el: '#zxwPag4', clickable: true },
    navigation: { nextEl: '#zxwNext4', prevEl: '#zxwPrev4' }
  }, zxwGetEffectOptions(zxwEffect), { initialSlide: zxwStartIndex }));

  zxwCurrentEffect = zxwEffect;
  zxwSyncEffectButtons();
}

// 同步七个效果按钮的选中状态（先清除全部，再选中当前效果）
function zxwSyncEffectButtons() {
  var zxwButtons = document.querySelectorAll('.zxw-effect-btn');

  zxwButtons.forEach(function (zxwButton) {
    zxwButton.classList.remove('zxw-effect-btn--active');
  });

  zxwButtons.forEach(function (zxwButton) {
    if (zxwButton.dataset.effect === zxwCurrentEffect) {
      zxwButton.classList.add('zxw-effect-btn--active');
    }
  });
}

// 为演示四的七个效果按钮绑定点击切换事件
function zxwBindEffectButtons() {
  var zxwButtons = document.querySelectorAll('.zxw-effect-btn');

  zxwButtons.forEach(function (zxwButton) {
    zxwButton.addEventListener('click', function () {
      if (zxwButton.dataset.effect === zxwCurrentEffect) {
        return;
      }
      zxwRenderEffectSwiper(zxwButton.dataset.effect);
    });
  });
}

// 绑定 creative 角度滑块：拖动时实时改写 prev / next 的旋转角度，供答辩现场演示
function zxwBindCreativeTune() {
  var zxwRange = document.getElementById('zxwRotateRange');
  var zxwValue = document.getElementById('zxwRotateVal');

  if (!zxwRange) {
    return;
  }

  zxwRange.addEventListener('input', function () {
    zxwCreativeRotate = Number(zxwRange.value);
    zxwValue.textContent = zxwCreativeRotate;

    if (zxwCurrentEffect === 'creative' && zxwEffectSwiper) {
      zxwEffectSwiper.params.creativeEffect.prev.rotate[1] = zxwCreativeRotate;
      zxwEffectSwiper.params.creativeEffect.next.rotate[1] = -Math.round(zxwCreativeRotate * 0.7);
      zxwEffectSwiper.update();
      zxwEffectSwiper.slideTo(zxwEffectSwiper.activeIndex, 0);
    }
  });
}

// 初始化展品墙：六件展品 + 分页导航 + 键盘左右键切换（课堂未讲的超纲能力）
function zxwInitGallerySwiper() {
  zxwGallerySwiper = new Swiper('#zxwGallerySw', {
    loop: true,
    speed: 700,
    slidesPerView: 1.15,
    spaceBetween: 18,
    keyboard: {
      enabled: true,
      onlyInViewport: true
    },
    pagination: { el: '#zxwGalleryPag', clickable: true },
    navigation: { nextEl: '#zxwGalleryNext', prevEl: '#zxwGalleryPrev' },
    breakpoints: {
      880: { slidesPerView: 2.15, spaceBetween: 24 }
    }
  });

  zxwBindGalleryFocus();
}

// 点击展品墙时让轮播容器获得焦点，保证方向键可以控制轮播而不是滚动页面
function zxwBindGalleryFocus() {
  var zxwGalleryEl = document.getElementById('zxwGallerySw');

  zxwGalleryEl.addEventListener('click', function () {
    zxwGalleryEl.focus();
  });
}

// 页面加载完成后统一初始化所有轮播演示
document.addEventListener('DOMContentLoaded', function () {
  // 先记录演示四的原始结构，后续切换效果时用它还原
  zxwEffectSlidesMarkup = document.querySelector('#zxwSw4 .swiper-wrapper').innerHTML;

  zxwInitMinimalSwiper();
  zxwInitPagerSwiper();
  zxwInitAutoSwiper();
  zxwRenderEffectSwiper('slide');
  zxwBindEffectButtons();
  zxwBindCreativeTune();
  zxwInitGallerySwiper();
});
