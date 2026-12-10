/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：社区帖子与消息接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwAuthRequired } = require('../middleware/zxw_auth');
const { zxwPostList, zxwPostCreate, zxwPostLike, zxwMessageList } = require('../controllers/zxw_postController');

router.get('/list', zxwPostList);
router.post('/create', zxwAuthRequired, zxwPostCreate);
router.post('/like/:id', zxwPostLike);
module.exports = router;
