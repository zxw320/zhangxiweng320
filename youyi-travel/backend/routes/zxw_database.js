/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：数据库连接测试路由
*/
const express = require('express');
const router = express.Router();

const { zxwConnectDatabase } = require('../controllers/zxw_databaseController');

// POST /api/database/connect
router.post('/connect', zxwConnectDatabase);

module.exports = router;
