/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：消息接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwAuthRequired } = require('../middleware/zxw_auth');
const { zxwMessageList } = require('../controllers/zxw_postController');

// 消息列表需要登录态
router.get('/list', zxwAuthRequired, zxwMessageList);

module.exports = router;
