/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：MySQL 连接池配置，凭据读取 backend/.env，不出现在代码中
*/
require('dotenv').config();
const mysql = require('mysql2/promise');

const zxwPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'zxw_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

// 测试数据库连接
async function zxwTestConnection() {
  const connection = await zxwPool.getConnection();
  await connection.ping();
  connection.release();
  return true;
}

module.exports = { zxwPool, zxwTestConnection };
