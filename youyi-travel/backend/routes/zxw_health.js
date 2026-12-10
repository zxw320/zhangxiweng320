/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：健康检查路由（验证服务与数据库连接）
*/
const express = require('express');
const router = express.Router();

const { zxwCheckHealth } = require('../controllers/zxw_healthController');

// GET /api/health
router.get('/', zxwCheckHealth);

module.exports = router;
