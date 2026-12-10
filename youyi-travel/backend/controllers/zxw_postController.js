/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：社区帖子与消息接口控制器
*/
const { zxwPool } = require('../config/zxw_db');

// GET /api/post/list?keyword=&page=1&pageSize=10  社区帖子列表（联表用户昵称头像）
async function zxwPostList(req, res) {
  try {
    const { keyword } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 10);
    const where = [];
    const params = [];
    if (keyword) { where.push('(p.zxw_title LIKE ? OR p.zxw_content LIKE ?)'); params.push('%' + keyword + '%', '%' + keyword + '%'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [countRows] = await zxwPool.query('SELECT COUNT(*) AS total FROM zxw_post p ' + whereSql, params);
    const total = countRows[0].total;
    const [rows] = await zxwPool.query(
      'SELECT p.zxw_id, p.zxw_title, p.zxw_content, p.zxw_image, p.zxw_likes, p.zxw_created_at, ' +
      'u.zxw_nickname, u.zxw_avatar FROM zxw_post p LEFT JOIN zxw_user u ON p.zxw_user_id = u.zxw_id ' +
      whereSql + ' ORDER BY p.zxw_created_at DESC LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]
    );
    res.json({
      code: 0, msg: 'ok',
      data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
    });
  } catch (err) {
    console.error('帖子列表失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/post/create 发布帖子（需要登录）
async function zxwPostCreate(req, res) {
  try {
    const { title, content, image } = req.body || {};
    if (!title || !content) return res.json({ code: 1001, msg: '标题和内容不能为空', data: null });
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image) VALUES (?,?,?,?)',
      [req.zxwUser.zxw_id, title, content, image || '/images/banner-ink.jpg']
    );
    res.json({ code: 0, msg: '发布成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/post/like/:id 点赞
async function zxwPostLike(req, res) {
  try {
    const id = parseInt(req.params.id);
    await zxwPool.query('UPDATE zxw_post SET zxw_likes = zxw_likes + 1 WHERE zxw_id = ?', [id]);
    const [rows] = await zxwPool.query('SELECT zxw_likes FROM zxw_post WHERE zxw_id = ?', [id]);
    res.json({ code: 0, msg: '点赞成功', data: { likes: rows[0] ? rows[0].zxw_likes : 0 } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// GET /api/message/list?toUserId=  消息列表（联表发送者昵称头像）
async function zxwMessageList(req, res) {
  try {
    const toUserId = parseInt(req.query.toUserId) || req.zxwUser.zxw_id;
    const [rows] = await zxwPool.query(
      'SELECT m.zxw_id, m.zxw_content, m.zxw_is_read, m.zxw_created_at, m.zxw_from_user_id, ' +
      'u.zxw_nickname, u.zxw_avatar FROM zxw_message m LEFT JOIN zxw_user u ON m.zxw_from_user_id = u.zxw_id ' +
      'WHERE m.zxw_to_user_id = ? ORDER BY m.zxw_created_at DESC LIMIT 50',
      [toUserId]
    );
    res.json({ code: 0, msg: 'ok', data: { list: rows } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = { zxwPostList, zxwPostCreate, zxwPostLike, zxwMessageList };
