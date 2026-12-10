/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：评论结构化分析接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwAnalyze } = require('../controllers/zxw_harnessController');

router.post('/analyze', zxwAnalyze);

module.exports = router;
