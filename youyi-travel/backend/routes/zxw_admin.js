/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：后台管理接口路由（全部经 zxwAuthRequired，未登录返回 code=401）
*/
const express = require('express');
const router = express.Router();
const { zxwAuthRequired } = require('../middleware/zxw_auth');
const {
  zxwAdminHotelList, zxwAdminHotelCreate, zxwAdminHotelUpdate, zxwAdminHotelDelete,
  zxwAdminPostList, zxwAdminPostCreate, zxwAdminPostUpdate, zxwAdminPostDelete,
  zxwAdminUserList, zxwAdminUserCreate, zxwAdminUserUpdate, zxwAdminUserDelete,
  zxwAdminStatOverview
} = require('../controllers/zxw_adminController');

// 所有后台接口需登录
router.use(zxwAuthRequired);

// 酒店管理
router.get('/hotel/list', zxwAdminHotelList);
router.post('/hotel', zxwAdminHotelCreate);
router.put('/hotel/:id', zxwAdminHotelUpdate);
router.delete('/hotel/:id', zxwAdminHotelDelete);

// 帖子管理
router.get('/post/list', zxwAdminPostList);
router.post('/post', zxwAdminPostCreate);
router.put('/post/:id', zxwAdminPostUpdate);
router.delete('/post/:id', zxwAdminPostDelete);

// 用户管理
router.get('/user/list', zxwAdminUserList);
router.post('/user', zxwAdminUserCreate);
router.put('/user/:id', zxwAdminUserUpdate);
router.delete('/user/:id', zxwAdminUserDelete);

// 仪表盘统计
router.get('/stat/overview', zxwAdminStatOverview);

module.exports = router;
