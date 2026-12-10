/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：登录态鉴权中间件：校验请求头中的 token，未登录返回 code=401
*/
const { zxwPool } = require('../config/zxw_db');

async function zxwAuthRequired(req, res, next) {
  try {
    const auth = req.headers['authorization'] || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : (req.query.token || req.body.token || '');
    if (!token) {
      return res.json({ code: 401, msg: '未登录或登录已过期，请先登录', data: null });
    }
    const [rows] = await zxwPool.query(
      'SELECT zxw_id, zxw_username, zxw_nickname, zxw_avatar, zxw_role FROM zxw_user WHERE zxw_token = ? LIMIT 1',
      [token]
    );
    if (rows.length === 0) {
      return res.json({ code: 401, msg: '登录态无效，请重新登录', data: null });
    }
    // 把当前用户信息挂到 req 上，供后续控制器使用
    req.zxwUser = rows[0];
    next();
  } catch (err) {
    console.error('鉴权失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = { zxwAuthRequired };
