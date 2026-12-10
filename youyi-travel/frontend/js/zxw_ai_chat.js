/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：AI 聊天页脚本：多轮对话、上下文压缩、历史会话加载、Enter 发送、加载态
*/
var zxwContext = [];     // 本轮上下文 [{role, content}]
var zxwSessionId = null; // 当前会话 id
var zxwSending = false;

// ===== 渲染消息 =====
function zxwAppendMsg(role, content) {
  var box = document.getElementById('zxwChatBox');
  var div = document.createElement('div');
  div.className = 'zxw-msg zxw-msg-' + (role === 'user' ? 'user' : 'ai');
  div.innerHTML =
    '<div class="zxw-msg-avatar"><span class="zxw-iconfont ' + (role === 'user' ? 'zxw-icon-user' : 'zxw-icon-footprint') + '"></span></div>' +
    '<div class="zxw-msg-bubble">' + (role === 'user' ? zxwEscape(content) : zxwRenderMarkdown(content)) + '</div>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

// ===== 加载动画（打字中） =====
function zxwShowTyping() {
  var box = document.getElementById('zxwChatBox');
  var div = document.createElement('div');
  div.className = 'zxw-msg zxw-msg-ai';
  div.id = 'zxwTyping';
  div.innerHTML =
    '<div class="zxw-msg-avatar"><span class="zxw-iconfont zxw-icon-footprint"></span></div>' +
    '<div class="zxw-msg-bubble"><span class="zxw-typing"><i></i><i></i><i></i></span></div>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// ===== 发送 =====
function zxwSend() {
  if (zxwSending) return;
  var input = document.getElementById('zxwChatInput');
  var text = input.value.trim();
  if (!text) return;
  input.value = '';
  zxwAppendMsg('user', text);
  zxwContext.push({ role: 'user', content: text });
  zxwUpdateCtxInfo();

  zxwSending = true;
  document.getElementById('zxwSendBtn').disabled = true;
  zxwShowTyping();

  zxwRequest('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: zxwContext, sessionId: zxwSessionId, userId: (zxwGetUser() || {}).id })
  }).then(function (result) {
    console.log('AI 回复：', result);
    document.getElementById('zxwTyping') && document.getElementById('zxwTyping').remove();
    zxwSending = false;
    document.getElementById('zxwSendBtn').disabled = false;
    if (result && result.code === 0) {
      zxwSessionId = result.data.sessionId;
      zxwContext.push({ role: 'assistant', content: result.data.reply });
      zxwAppendMsg('assistant', result.data.reply);
      zxwUpdateCtxInfo();
      zxwLoadSessions(); // 刷新会话列表
    } else {
      zxwAppendMsg('assistant', '抱歉，出错了：' + ((result && result.msg) || '网络异常'));
    }
  });
}

// ===== 历史压缩（方向一要求：历史压缩落库） =====
function zxwCompressHistory() {
  if (zxwContext.length === 0) { alert('当前对话为空，暂无可压缩内容'); return; }
  console.log('请求压缩历史，当前上下文长度：', zxwContext.length);
  zxwRequest('/api/ai/compress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: zxwContext, sessionId: zxwSessionId })
  }).then(function (result) {
    console.log('压缩结果：', result);
    if (result && result.code === 0) {
      zxwContext = [{ role: 'assistant', content: '（历史摘要）' + result.data.summary }];
      zxwAppendMsg('assistant', '已将历史对话压缩为摘要：\n' + result.data.summary + '\n\n——之后我会基于这段摘要继续对话，节省上下文空间。');
      zxwUpdateCtxInfo();
    } else {
      alert('压缩失败：' + ((result && result.msg) || '网络异常'));
    }
  });
}

// ===== 上下文长度提示 =====
function zxwUpdateCtxInfo() {
  document.getElementById('zxwCtxInfo').textContent =
    '上下文消息数：' + zxwContext.length + (zxwSessionId ? ' · 会话 #' + zxwSessionId : '');
}

// ===== 新对话 =====
function zxwNewSession() {
  zxwContext = [];
  zxwSessionId = null;
  var box = document.getElementById('zxwChatBox');
  box.innerHTML =
    '<div class="zxw-msg zxw-msg-ai">' +
    '<div class="zxw-msg-avatar"><span class="zxw-iconfont zxw-icon-footprint"></span></div>' +
    '<div class="zxw-msg-bubble">新对话已开启，请问想去哪里旅行？</div></div>';
  zxwUpdateCtxInfo();
  console.log('已开启新对话');
}

// ===== 历史会话列表 + 点击恢复 =====
function zxwLoadSessions() {
  zxwRequest('/api/ai/sessions').then(function (result) {
    if (!result || result.code !== 0) return;
    var list = result.data.list.slice(0, 8);
    document.getElementById('zxwSessionList').innerHTML =
      '<span style="font-size:13px;color:#7b879b;line-height:34px">历史会话：</span>' +
      list.map(function (s) {
        return '<span class="zxw-session-chip' + (s.id === zxwSessionId ? ' zxw-cur' : '') + '" onclick="zxwOpenSession(' + s.id + ')">' +
          zxwEscape(s.title.slice(0, 10)) + ' (' + s.msgCount + ')</span>';
      }).join('');
  });
}

function zxwOpenSession(id) {
  zxwRequest('/api/ai/messages?sessionId=' + id).then(function (result) {
    console.log('会话历史：', result);
    if (!result || result.code !== 0) return;
    zxwSessionId = id;
    zxwContext = result.data.list.slice();
    var box = document.getElementById('zxwChatBox');
    box.innerHTML = '';
    zxwContext.forEach(function (m) { zxwAppendMsg(m.role, m.content); });
    zxwUpdateCtxInfo();
    zxwLoadSessions();
  });
}

// ===== Enter 发送 =====
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('zxwChatInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      zxwSend();
    }
  });
});

zxwLoadSessions();
zxwUpdateCtxInfo();
zxwRenderHeaderUser();
