/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：RAG 知识库接口路由
*/
const express = require('express');
const router = express.Router();
const { zxwUpload, zxwFiles, zxwDeleteFile, zxwQuery } = require('../controllers/zxw_ragController');

router.post('/upload', zxwUpload);
router.get('/files', zxwFiles);
router.delete('/files/:id', zxwDeleteFile);
router.post('/query', zxwQuery);

module.exports = router;
