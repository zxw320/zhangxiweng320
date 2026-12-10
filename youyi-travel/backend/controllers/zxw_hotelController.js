/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：酒店接口控制器：分页列表（城市/分类/关键词搜索）、详情
*/
const { zxwPool } = require('../config/zxw_db');

// GET /api/hotel/list?keyword=&city=&category=&page=1&pageSize=6
async function zxwList(req, res) {
  try {
    const { keyword, city, category } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 6);
    const where = [];
    const params = [];
    if (keyword) { where.push('(zxw_name LIKE ? OR zxw_description LIKE ? OR zxw_city LIKE ?)'); params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%'); }
    if (city) { where.push('zxw_city = ?'); params.push(city); }
    if (category) { where.push('zxw_category = ?'); params.push(category); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await zxwPool.query('SELECT COUNT(*) AS total FROM zxw_hotel ' + whereSql, params);
    const total = countRows[0].total;
    const [rows] = await zxwPool.query(
      'SELECT zxw_id, zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description FROM zxw_hotel ' +
      whereSql + ' ORDER BY zxw_rating DESC LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]
    );
    console.log('酒店列表：page=' + page + ' total=' + total + ' rows=' + rows.length);
    res.json({
      code: 0, msg: 'ok',
      data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
    });
  } catch (err) {
    console.error('酒店列表失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// GET /api/hotel/detail?id=1
async function zxwDetail(req, res) {
  try {
    const id = parseInt(req.query.id);
    if (!id) return res.json({ code: 1001, msg: '参数错误：缺少酒店 id', data: null });
    const [rows] = await zxwPool.query('SELECT * FROM zxw_hotel WHERE zxw_id = ? LIMIT 1', [id]);
    if (rows.length === 0) return res.json({ code: 2001, msg: '酒店不存在', data: null });
    res.json({ code: 0, msg: 'ok', data: rows[0] });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// GET /api/hotel/categories 获取城市与分类（筛选栏）
async function zxwCategories(req, res) {
  try {
    const [cities] = await zxwPool.query('SELECT DISTINCT zxw_city FROM zxw_hotel ORDER BY zxw_city');
    const [cats] = await zxwPool.query('SELECT DISTINCT zxw_category FROM zxw_hotel');
    res.json({
      code: 0, msg: 'ok',
      data: { cities: cities.map(r => r.zxw_city), categories: cats.map(r => r.zxw_category) }
    });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = { zxwList, zxwDetail, zxwCategories };
