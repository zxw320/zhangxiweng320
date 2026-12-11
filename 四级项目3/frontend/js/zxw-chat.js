// ============================================================
// AI 智能客服聊天页脚本
// 姓名：张曦文 | 学号：24002120320 | 2026-12-08 | Kimi-K3
// 功能：消息渲染 / fetch 调后端 / 多轮会话 / 加载态 / 快捷问题
// ============================================================

// 生成会话 ID（按浏览器会话保留，后端据此做多轮上下文）
var zxw_sessionId = 'zxw_' + Date.now();

// DOM 引用
var zxw_chatBody = document.getElementById('zxw_chatBody');
var zxw_input = document.getElementById('zxw_input');
var zxw_sendBtn = document.getElementById('zxw_sendBtn');
var zxw_clearBtn = document.getElementById('zxw_clearBtn');
var zxw_healthLine = document.getElementById('zxw_healthLine');
var zxw_quickQs = document.getElementById('zxw_quickQs');
var zxw_sending = false; // 发送中锁，防连点

// 底部滚动到最新一条消息
function zxw_scrollBottom() {
  zxw_chatBody.scrollTop = zxw_chatBody.scrollHeight;
}

// 渲染一条消息气泡：role 为 user / bot，sources 为引用分类数组
function zxw_renderMsg(role, text, sources) {
  var row = document.createElement('div');
  row.className = 'zxw_msg ' + (role === 'user' ? 'zxw_msgUser' : 'zxw_msgBot');

  var avatar = document.createElement('div');
  avatar.className = 'zxw_avatar';
  avatar.textContent = role === 'user' ? '我' : '豆';

  var bubble = document.createElement('div');
  bubble.className = 'zxw_bubble';
  bubble.textContent = text;

  // 引用来源（RAG 检索命中的知识库分类）
  if (sources && sources.length) {
    var src = document.createElement('div');
    src.className = 'zxw_sources';
    src.textContent = '依据知识库：';
    sources.forEach(function (s) {
      var tag = document.createElement('span');
      tag.textContent = s;
      src.appendChild(tag);
    });
    bubble.appendChild(src);
  }

  row.appendChild(avatar);
  row.appendChild(bubble);
  zxw_chatBody.insertBefore(row, zxw_quickQs);
  zxw_scrollBottom();
  return row;
}

// 显示「正在输入」三点动画，返回动画节点用于移除
function zxw_showTyping() {
  var row = document.createElement('div');
  row.className = 'zxw_msg zxw_msgBot';
  row.id = 'zxw_typingRow';
  row.innerHTML = '<div class="zxw_avatar">豆</div>' +
    '<div class="zxw_bubble"><span class="zxw_typing"><i></i><i></i><i></i></span></div>';
  zxw_chatBody.insertBefore(row, zxw_quickQs);
  zxw_scrollBottom();
}

// 移除「正在输入」动画
function zxw_hideTyping() {
  var row = document.getElementById('zxw_typingRow');
  if (row) row.remove();
}

// 后端不可用时的本地规则回复（静态演示）
function zxw_localReply(text) {
  if (/营业|几点|开门|关门|时间/.test(text)) {
    return '小食每天 10:00 开始营业，22:30 打烊，21:50 停止点单；节假日照常营业。';
  }
  if (/招牌|推荐|好吃|特色|必点/.test(text)) {
    return '招牌菜推荐：牛肉面、糖醋里脊、麻婆豆腐和手工酸梅汤，都是店里点单率最高的选择。';
  }
  if (/配送|外卖|范围|送餐|多远/.test(text)) {
    return '配送范围为门店周边 5 公里，起送价 20 元；雨雪天气配送时间可能延长 10-15 分钟。';
  }
  if (/你好|您好|hi|hello/i.test(text)) {
    return '你好，我是中华美食街在线客服，可以回答营业时间、招牌菜和配送范围等问题。';
  }
  if (/谢谢|感谢/.test(text)) {
    return '不客气，祝您用餐愉快，欢迎再次光临中华美食街。';
  }
  return '这个问题我还需要学习。目前我可以回答营业时间、招牌菜和配送范围相关的问题。';
}

// 调用后端 /api/ai/chat 并渲染回复
function zxw_sendMessage(text) {
  text = (text || '').trim();
  if (!text || zxw_sending) return;

  zxw_sending = true;
  zxw_sendBtn.disabled = true;
  zxw_renderMsg('user', text);
  zxw_showTyping();

  // 控制台留证：本次发送内容（实验要求）
  console.log('[发送给后端]', { sessionId: zxw_sessionId, message: text });

  fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: zxw_sessionId, message: text })
  })
    .then(function (r) { return r.json(); })
    .then(function (json) {
      console.log('[后端返回]', json);
      zxw_hideTyping();
      if (json.code === 0) {
        zxw_renderMsg('bot', json.data.reply, json.data.sources);
      } else {
        zxw_renderMsg('bot', '抱歉，出错了：' + json.msg);
      }
    })
    .catch(function (e) {
      console.error('[网络错误]', e);
      zxw_hideTyping();
      // 静态部署时后端不可用，使用本地规则回复保证演示可用
      zxw_renderMsg('bot', zxw_localReply(text), ['本地演示']);
    })
    .finally(function () {
      zxw_sending = false;
      zxw_sendBtn.disabled = false;
      zxw_input.value = '';
      zxw_input.style.height = 'auto';
    });
}

// 发送按钮点击
zxw_sendBtn.addEventListener('click', function () {
  zxw_sendMessage(zxw_input.value);
});

// 键盘事件：Enter 发送、Shift+Enter 换行，输入框随内容增高
zxw_input.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    zxw_sendMessage(zxw_input.value);
  }
});
zxw_input.addEventListener('input', function () {
  zxw_input.style.height = 'auto';
  zxw_input.style.height = Math.min(zxw_input.scrollHeight, 100) + 'px';
});

// 快捷问题点击：自动填入并发送
zxw_quickQs.addEventListener('click', function (e) {
  if (e.target.classList.contains('zxw_quickQ')) {
    zxw_sendMessage(e.target.textContent);
  }
});

// 清空对话：新会话 ID，重置消息区
zxw_clearBtn.addEventListener('click', function () {
  zxw_sessionId = 'zxw_' + Date.now();
  var rows = zxw_chatBody.querySelectorAll('.zxw_msg');
  rows.forEach(function (r) { r.remove(); });
  zxw_renderMsg('bot', '已开始新的对话，请问有什么可以帮您？');
});

// 启动时检查后端健康状态，回显是否已配置 API Key
fetch('/api/ai/health')
  .then(function (r) { return r.json(); })
  .then(function (json) {
    console.log('[健康检查]', json);
    if (json.code === 0) {
      zxw_healthLine.textContent = json.data.keyConfigured
        ? '在线 · 大模型已连接（' + json.data.model + '）'
        : '在线 · 本地演示模式（未配置 API Key）';
    }
  })
  .catch(function () {
    zxw_healthLine.textContent = '本地演示模式 · 未连接后端，使用内置规则回复';
  });
