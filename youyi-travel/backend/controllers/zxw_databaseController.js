/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：数据库连接测试控制器
*/
const mysql = require('mysql2/promise');
require('dotenv').config();

// POST /api/database/connect 使用页面传入的用户名密码尝试连接 MySQL
async function zxwConnectDatabase(req, res) {
  const body = req.body || {};
  const zxwUsername = body.zxwUsername;
  const zxwPassword = body.zxwPassword;

  if (!zxwUsername || zxwPassword === undefined) {
    return res.json({ code: 1, msg: '请输入用户名和密码', data: null });
  }

  try {
    const zxwConn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: zxwUsername,
      password: zxwPassword,
      allowPublicKeyRetrieval: true
    });
    const [zxwRows] = await zxwConn.query('SELECT VERSION() AS zxwVersion');
    await zxwConn.end();
    console.log('数据库连接成功，用户：' + zxwUsername);
    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: { zxwVersion: zxwRows[0].zxwVersion }
    });
  } catch (error) {
    console.error('数据库连接失败：', error.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + error.message,
      data: null
    });
  }
}

module.exports = { zxwConnectDatabase };
