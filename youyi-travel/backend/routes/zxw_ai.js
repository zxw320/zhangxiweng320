/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：AI 旅行助手接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwChat, zxwCompress, zxwSessions, zxwSessionMessages } = require('../controllers/zxw_aiController');

router.post('/chat', zxwChat);
router.post('/compress', zxwCompress);
router.get('/sessions', zxwSessions);
router.get('/messages', zxwSessionMessages);

module.exports = router;
