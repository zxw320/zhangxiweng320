# 逸游旅行（Travel App）

高级网页设计 I 三级项目 + LLM 应用设计期末大作业（模仿携程移动端旅游网站）

- 姓名：张曦文
- 学号：24002120320
- 班级：电子商务24003班
- 项目类别：模仿（参考《逸游旅行》）

## 功能一览

- 前台 8 个页面：首页（轮播+Canvas 动画）、酒店列表（搜索/筛选/分页）、酒店详情（URL 传参）、旅行社区（发帖/点赞）、消息（登录可见）、行程清单、个人中心、登录/注册（图形验证码 + md5 加密 + token 登录态保持）
- 后台管理：酒店/帖子/用户三实体 CRUD + 搜索 + 分页 + 未登录 401 拦截 + ECharts 数据仪表盘（本地库）
- LLM 应用四方向（后端代理调用硅基流动，密钥不出后端）：
  1. 基础 AI 聊天：多轮上下文 + 历史压缩 + 会话/消息落库
  2. RAG 知识库：攻略文档上传解析、切分入库、检索问答（带引用来源）
  3. Harness Engineering：评论 → 严格 JSON（解析/校验/重试/兜底）
  4. 自选题：拍照识景点（视觉大模型图像识别）

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（无第三方框架；ECharts 为本地文件）
- 后端：Node.js + Express（RESTful + MVC），接口前缀 `/api/`，端口 8320
- 数据库：MySQL（utf8mb4，8 张表，每表 ≥ 8 条测试数据）

## 目录结构

```
frontend/   前端页面（css/ js/ fonts/ images/）
backend/    后端服务（routes/ controllers/ config/ middleware/ scripts/）
```

## 启动方式

1. 配置 `backend/.env`（数据库凭据、LLM_API_KEY 等）
2. 按 `backend/zxw_database.md` 重建数据库
3. 启动：

```bash
cd backend
npm install
node server.js
```

访问 http://localhost:8320 即可打开首页；也可双击根目录 `启动后台.bat`。

## 测试账号

- 管理员：admin / admin888
- 普通用户：zhangxw / zxw123456
- 其余用户密码均为 123456
