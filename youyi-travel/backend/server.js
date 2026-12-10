/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：后端服务入口，端口固定为 8320
*/
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8320;

// 开放全部跨域访问（仅用于课程作业）
app.use(cors());

// 解析 JSON 与表单请求体
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 使用 express.static 托管 frontend/ 静态资源目录
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 挂载 /api/ 路由
const zxwApiRouter = require('./routes/zxw_index');
app.use('/api', zxwApiRouter);

// 启动服务
app.listen(PORT, function () {
  console.log('服务已启动：http://localhost:' + PORT);
});
