/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：用户接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwAuthRequired } = require('../middleware/zxw_auth');
const {
  zxwCaptcha, zxwRegister, zxwLogin, zxwLogout, zxwProfile, zxwItinerary
} = require('../controllers/zxw_userController');

router.get('/captcha', zxwCaptcha);
router.post('/register', zxwRegister);
router.post('/login', zxwLogin);
router.post('/logout', zxwLogout);
router.get('/profile', zxwAuthRequired, zxwProfile);
router.get('/itinerary', zxwAuthRequired, zxwItinerary);

module.exports = router;
