/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：/api/ 路由汇总入口
*/
const express = require('express');
const router = express.Router();

const zxwHealthRoutes = require('./zxw_health');
const zxwDatabaseRoutes = require('./zxw_database');
const zxwUserRoutes = require('./zxw_user');
const zxwHotelRoutes = require('./zxw_hotel');
const zxwPostRoutes = require('./zxw_post');
const zxwMessageRoutes = require('./zxw_message');
const zxwAdminRoutes = require('./zxw_admin');
const zxwAiRoutes = require('./zxw_ai');
const zxwRagRoutes = require('./zxw_rag');
const zxwHarnessRoutes = require('./zxw_harness');
const zxwVisionRoutes = require('./zxw_vision');

// 健康检查
router.use('/health', zxwHealthRoutes);
// 数据库连接测试
router.use('/database', zxwDatabaseRoutes);
// 用户：验证码/注册/登录/退出/个人信息
router.use('/user', zxwUserRoutes);
// 酒店：列表/详情/筛选
router.use('/hotel', zxwHotelRoutes);
// 社区帖子：列表/发布/点赞
router.use('/post', zxwPostRoutes);
// 消息：列表
router.use('/message', zxwMessageRoutes);
// 后台管理：三实体 CRUD + 统计（未登录 401）
router.use('/admin', zxwAdminRoutes);
// AI：多轮对话/历史压缩/会话
router.use('/ai', zxwAiRoutes);
// RAG：知识库上传/列表/问答
router.use('/rag', zxwRagRoutes);
// 评论结构化
router.use('/harness', zxwHarnessRoutes);
// 拍照识景点
router.use('/vision', zxwVisionRoutes);

module.exports = router;
