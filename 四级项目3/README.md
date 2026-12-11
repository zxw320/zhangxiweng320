# 豆瓣书影音 · AI 智能客服（四级项目3）

> 姓名：张曦文 | 学号：24002120320 | 课程：高级网页设计 I · LLM 应用设计实验
> 选题：**知识库管理（RAG）+ 基础 AI 聊天**——为四级项目1豆瓣书影音站增加智能客服「小豆」

## 功能清单

- 手机端 390px 聊天页（`frontend/index.html`），消息气泡区分用户/客服，与豆瓣站视觉统一
- 多轮对话：按 `sessionId` 维护历史，后端保留最近 10 轮实现上下文压缩
- RAG 检索增强：三层优化（中文停用词过滤 → 口语同义映射 → 命中率打分），Top-K 片段拼入 system 提示词，回复标注「依据知识库」来源
- 提示词工程：角色设定 + 能力边界（只答豆瓣产品问题，不编造）+ 输出格式约束（≤150字、口语化）
- API Key 仅保存在服务端 `.env`，后端统一转发、统一响应 `{code, msg, data}`
- 未配置 Key 时自动进入本地知识库兜底模式，页面仍可完整演示
- 输入校验（空/超长）、加载动画、Enter 发送 / Shift+Enter 换行、快捷问题、清空会话
- 终端与浏览器控制台双路留证（发送给 LLM 的提示词、收到的回复）

## 目录结构

```
四级项目3/
├── frontend/            # 纯静态前端（原生 HTML/CSS/JS，无框架无 CDN）
│   ├── index.html       # 聊天页
│   ├── css/zxw-chat.css
│   └── js/zxw-chat.js
├── backend/             # Express 中间层
│   ├── server.js        # 入口（端口 8325）
│   ├── ai.js            # /api/ai/chat、/api/ai/health
│   ├── rag.js           # 检索打分
│   ├── knowledge.js     # 知识库语料（8 条）
│   ├── .env.example     # 配置模板（复制为 .env 并填入 Key）
│   ├── zxw_interface.md # 接口清单
│   └── zxw_database.md  # MySQL 建表 SQL + 测试数据
├── package.json
└── .gitignore
```

## 启动步骤

```bash
cd 四级项目3
npm install
copy backend\.env.example backend\.env
# 编辑 backend\.env，填入 LLM_API_KEY（硅基流动 https://siliconflow.cn 申请）
node backend\server.js
# 浏览器打开 http://localhost:8325/
```

> 不填 Key 也能启动：页面进入「本地演示模式」，直接检索本地知识库作答，便于课堂无网演示。

## 配置项（backend/.env）

| 变量 | 说明 | 默认值 |
|---|---|---|
| LLM_API_KEY | 硅基流动 API Key | 空（空则兜底模式） |
| LLM_BASE_URL | OpenAI 兼容接口地址 | https://api.siliconflow.cn/v1 |
| LLM_MODEL | 模型名 | deepseek-ai/DeepSeek-V3 |
| LLM_TEMPERATURE | 温度（客服低发散） | 0.3 |
| PORT | 服务端口（学号后三位） | 8325 |
