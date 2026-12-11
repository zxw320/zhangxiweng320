<!-- 姓名：张曦文 | 学号：24002120320 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash -->

# 星河视界 · 个人网页作品站

- **学号**：24002120320
- **姓名**：张曦文
- **项目类别**：自选、模仿
- **技术栈**：原生 HTML / CSS / JavaScript + Node.js / Express + MySQL

## 目录结构

```
.
├── frontend/              前端静态资源（express.static 托管）
│   ├── index.html         首页（项目信息 + 页面导航 + Canvas 背景动画）
│   ├── css/               样式文件
│   ├── js/                脚本文件
│   ├── fonts/             iconfont 图标文件
│   └── images/            图片资源
├── backend/               后端服务
│   ├── server.js          入口，端口 8422
│   ├── config/            数据库等配置
│   ├── routes/            路由层
│   ├── controllers/       控制器层
│   ├── models/            模型层
│   ├── zxw_interface.md   接口记录
│   └── zxw_database.md    数据库记录
├── AGENTS.md              项目开发约定
├── liusiyuan_prompt.md    开发指令记录
└── readme.md
```

## 启动方式

```bash
cd backend
npm install
npm start
```

启动后访问：

- 首页：http://localhost:8422/index.html
- 健康检查：http://localhost:8422/api/zxw/health
- 项目信息：http://localhost:8422/api/zxw/project/info

数据库连接信息保存在 `backend/.env`（已在 `.gitignore` 中排除）。
