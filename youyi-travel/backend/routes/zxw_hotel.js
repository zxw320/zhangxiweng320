/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：酒店接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwList, zxwDetail, zxwCategories } = require('../controllers/zxw_hotelController');

router.get('/list', zxwList);
router.get('/detail', zxwDetail);
router.get('/categories', zxwCategories);

module.exports = router;
