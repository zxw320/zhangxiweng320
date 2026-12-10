/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：健康检查控制器
*/
const { zxwPool, zxwTestConnection } = require('../config/zxw_db');

// GET /api/health 健康检查：验证服务与数据库连接
async function zxwCheckHealth(req, res) {
  try {
    await zxwTestConnection();
    res.json({ code: 0, msg: '服务与数据库连接正常', data: { status: 'ok' } });
  } catch (error) {
    console.error('健康检查失败：', error.message);
    res.json({ code: 1, msg: '数据库连接失败：' + error.message, data: { status: 'error' } });
  }
}

module.exports = { zxwCheckHealth };
