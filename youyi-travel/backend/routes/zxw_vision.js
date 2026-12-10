/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：旅行照片景点识别接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwRecognize } = require('../controllers/zxw_visionController');

router.post('/recognize', zxwRecognize);

module.exports = router;
