/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：后台管理接口控制器（全部经 zxwAuthRequired 中间件，未登录返回 code=401）
        实体：酒店 zxw_hotel / 帖子 zxw_post / 用户 zxw_user
        功能：分页列表+搜索、新增、修改、删除、仪表盘统计
*/
const crypto = require('crypto');
const { zxwPool } = require('../config/zxw_db');

// ============ 酒店 CRUD ============

// GET /api/admin/hotel/list?keyword=&page=&pageSize=
async function zxwAdminHotelList(req, res) {
  try {
    const { keyword } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 8);
    const where = [];
    const params = [];
    if (keyword) { where.push('(zxw_name LIKE ? OR zxw_city LIKE ? OR zxw_category LIKE ?)'); params.push('%' + keyword + '%', '%' + keyword + '%', '%' + keyword + '%'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [countRows] = await zxwPool.query('SELECT COUNT(*) AS total FROM zxw_hotel ' + whereSql, params);
    const total = countRows[0].total;
    const [rows] = await zxwPool.query('SELECT * FROM zxw_hotel ' + whereSql + ' ORDER BY zxw_id DESC LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]);
    res.json({ code: 0, msg: 'ok', data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/admin/hotel 新增酒店
async function zxwAdminHotelCreate(req, res) {
  try {
    const { name, city, category, price, rating, image, address, description } = req.body || {};
    if (!name || !city || price == null) return res.json({ code: 1001, msg: '酒店名、城市、价格不能为空', data: null });
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES (?,?,?,?,?,?,?,?)',
      [name, city, category || '度假', price, rating || 4.5, image || '/images/hotel-lobby.jpg', address || '', description || '']
    );
    res.json({ code: 0, msg: '新增成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// PUT /api/admin/hotel/:id 修改酒店
async function zxwAdminHotelUpdate(req, res) {
  try {
    const id = parseInt(req.params.id);
    const { name, city, category, price, rating, image, address, description } = req.body || {};
    const [result] = await zxwPool.query(
      'UPDATE zxw_hotel SET zxw_name=?, zxw_city=?, zxw_category=?, zxw_price=?, zxw_rating=?, zxw_image=?, zxw_address=?, zxw_description=? WHERE zxw_id=?',
      [name, city, category, price, rating, image, address, description, id]
    );
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '酒店不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// DELETE /api/admin/hotel/:id 删除酒店
async function zxwAdminHotelDelete(req, res) {
  try {
    const [result] = await zxwPool.query('DELETE FROM zxw_hotel WHERE zxw_id = ?', [parseInt(req.params.id)]);
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '酒店不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ============ 帖子 CRUD ============

// GET /api/admin/post/list?keyword=&page=&pageSize=
async function zxwAdminPostList(req, res) {
  try {
    const { keyword } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 8);
    const where = [];
    const params = [];
    if (keyword) { where.push('(p.zxw_title LIKE ? OR p.zxw_content LIKE ?)'); params.push('%' + keyword + '%', '%' + keyword + '%'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [countRows] = await zxwPool.query('SELECT COUNT(*) AS total FROM zxw_post p ' + whereSql, params);
    const total = countRows[0].total;
    const [rows] = await zxwPool.query(
      'SELECT p.*, u.zxw_nickname FROM zxw_post p LEFT JOIN zxw_user u ON p.zxw_user_id = u.zxw_id ' +
      whereSql + ' ORDER BY p.zxw_id DESC LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]);
    res.json({ code: 0, msg: 'ok', data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/admin/post 新增帖子
async function zxwAdminPostCreate(req, res) {
  try {
    const { userId, title, content, image, likes } = req.body || {};
    if (!userId || !title || !content) return res.json({ code: 1001, msg: '用户、标题、内容不能为空', data: null });
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (?,?,?,?,?)',
      [userId, title, content, image || '/images/banner-ink.jpg', likes || 0]
    );
    res.json({ code: 0, msg: '新增成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// PUT /api/admin/post/:id 修改帖子
async function zxwAdminPostUpdate(req, res) {
  try {
    const id = parseInt(req.params.id);
    const { title, content, image, likes } = req.body || {};
    const [result] = await zxwPool.query(
      'UPDATE zxw_post SET zxw_title=?, zxw_content=?, zxw_image=?, zxw_likes=? WHERE zxw_id=?',
      [title, content, image, likes, id]
    );
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '帖子不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// DELETE /api/admin/post/:id 删除帖子
async function zxwAdminPostDelete(req, res) {
  try {
    const [result] = await zxwPool.query('DELETE FROM zxw_post WHERE zxw_id = ?', [parseInt(req.params.id)]);
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '帖子不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ============ 用户 CRUD（不做物理删除，做重置/禁用即可，这里提供新增与修改） ============

// GET /api/admin/user/list?keyword=&page=&pageSize=
async function zxwAdminUserList(req, res) {
  try {
    const { keyword } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 8);
    const where = [];
    const params = [];
    if (keyword) { where.push('(zxw_username LIKE ? OR zxw_nickname LIKE ?)'); params.push('%' + keyword + '%', '%' + keyword + '%'); }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [countRows] = await zxwPool.query('SELECT COUNT(*) AS total FROM zxw_user ' + whereSql, params);
    const total = countRows[0].total;
    const [rows] = await zxwPool.query(
      'SELECT zxw_id, zxw_username, zxw_nickname, zxw_avatar, zxw_role, zxw_created_at FROM zxw_user ' +
      whereSql + ' ORDER BY zxw_id LIMIT ? OFFSET ?',
      [...params, pageSize, (page - 1) * pageSize]);
    res.json({ code: 0, msg: 'ok', data: { list: rows, total, page, pageSize, totalPages: Math.ceil(total / pageSize) } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/admin/user 新增用户（密码 md5+salt）
async function zxwAdminUserCreate(req, res) {
  try {
    const { username, password, nickname, role } = req.body || {};
    if (!username || !password) return res.json({ code: 1001, msg: '用户名和密码不能为空', data: null });
    const [exists] = await zxwPool.query('SELECT zxw_id FROM zxw_user WHERE zxw_username = ?', [username]);
    if (exists.length > 0) return res.json({ code: 1006, msg: '用户名已存在', data: null });
    const salt = crypto.randomBytes(4).toString('hex');
    const md5 = crypto.createHash('md5').update(password + salt).digest('hex');
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES (?,?,?,?,?)',
      [username, md5, salt, nickname || username, role || 'user']
    );
    res.json({ code: 0, msg: '新增成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// PUT /api/admin/user/:id 修改用户（可改昵称/角色/重置密码）
async function zxwAdminUserUpdate(req, res) {
  try {
    const id = parseInt(req.params.id);
    const { nickname, role, password } = req.body || {};
    let sql = 'UPDATE zxw_user SET zxw_nickname=?, zxw_role=?';
    const params = [nickname, role];
    if (password) {
      const salt = crypto.randomBytes(4).toString('hex');
      const md5 = crypto.createHash('md5').update(password + salt).digest('hex');
      sql += ', zxw_password_md5=?, zxw_salt=?, zxw_token=NULL';
      params.push(md5, salt);
    }
    sql += ' WHERE zxw_id=?';
    params.push(id);
    const [result] = await zxwPool.query(sql, params);
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '用户不存在', data: null });
    res.json({ code: 0, msg: '修改成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// DELETE /api/admin/user/:id 删除用户
async function zxwAdminUserDelete(req, res) {
  try {
    const id = parseInt(req.params.id);
    if (id === 1) return res.json({ code: 3001, msg: '不允许删除超级管理员', data: null });
    await zxwPool.query('DELETE FROM zxw_message WHERE zxw_from_user_id = ? OR zxw_to_user_id = ?', [id, id]);
    await zxwPool.query('DELETE FROM zxw_post WHERE zxw_user_id = ?', [id]);
    const [result] = await zxwPool.query('DELETE FROM zxw_user WHERE zxw_id = ?', [id]);
    if (result.affectedRows === 0) return res.json({ code: 2001, msg: '用户不存在', data: null });
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// ============ 仪表盘统计 ============
// GET /api/admin/stat/overview  返回 ECharts 所需统计数据
async function zxwAdminStatOverview(req, res) {
  try {
    const [hotelCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_hotel');
    const [postCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_post');
    const [userCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_user');
    const [msgCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_message');
    const [kbCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_kb_doc');
    const [chatCount] = await zxwPool.query('SELECT COUNT(*) AS n FROM zxw_chat_session');
    // 各城市酒店数量（饼图）
    const [cityRows] = await zxwPool.query('SELECT zxw_city AS name, COUNT(*) AS value FROM zxw_hotel GROUP BY zxw_city ORDER BY value DESC');
    // 各类型酒店均价（柱状图）
    const [catRows] = await zxwPool.query('SELECT zxw_category AS name, ROUND(AVG(zxw_price),0) AS avgPrice, COUNT(*) AS cnt FROM zxw_hotel GROUP BY zxw_category');
    // 帖子点赞 TOP5（折线/柱状图）
    const [likeRows] = await zxwPool.query('SELECT zxw_title AS name, zxw_likes AS value FROM zxw_post ORDER BY zxw_likes DESC LIMIT 5');
    res.json({
      code: 0, msg: 'ok',
      data: {
        counts: {
          hotel: hotelCount[0].n, post: postCount[0].n, user: userCount[0].n,
          message: msgCount[0].n, kb: kbCount[0].n, chatSession: chatCount[0].n
        },
        cityDistribution: cityRows,
        categoryAvgPrice: catRows,
        topLikes: likeRows
      }
    });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = {
  zxwAdminHotelList, zxwAdminHotelCreate, zxwAdminHotelUpdate, zxwAdminHotelDelete,
  zxwAdminPostList, zxwAdminPostCreate, zxwAdminPostUpdate, zxwAdminPostDelete,
  zxwAdminUserList, zxwAdminUserCreate, zxwAdminUserUpdate, zxwAdminUserDelete,
  zxwAdminStatOverview
};
