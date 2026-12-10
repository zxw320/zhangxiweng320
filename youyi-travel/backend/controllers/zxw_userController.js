/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：用户接口控制器：图形验证码、注册、登录、退出、个人信息
        登录态保持：token 存入 zxw_user.zxw_token，前端保存后随请求携带
        演示模式：.env 中 DEMO_MODE=1 时登录/注册不校验验证码与密码，
        登录时用户不存在会自动创建账号；关闭开关立即恢复完整校验
*/
const crypto = require('crypto');
const { zxwPool } = require('../config/zxw_db');

// 演示模式开关（仅用于课程作业演示，默认关闭，保持完整校验）
const zxwDemoMode = process.env.DEMO_MODE === '1';

// ===== 图形验证码（内存存储，5 分钟过期） =====
const zxwCaptchaStore = new Map(); // id -> { text, expire }

function zxwGenCaptchaText() {
  // 去掉易混淆字符
  const chars = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  let s = '';
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function zxwMd5(pwd, salt) {
  return crypto.createHash('md5').update(pwd + salt).digest('hex');
}

// GET /api/user/captcha 生成图形验证码（SVG，无需第三方库）
function zxwCaptcha(req, res) {
  // 演示模式下不生成验证码，仅通知前端隐藏验证码输入框
  if (zxwDemoMode) return res.json({ code: 0, msg: 'ok', data: { demo: true } });
  const id = crypto.randomUUID();
  const text = zxwGenCaptchaText();
  zxwCaptchaStore.set(id, { text, expire: Date.now() + 5 * 60 * 1000 });
  // 定期清理过期验证码
  for (const [k, v] of zxwCaptchaStore) if (v.expire < Date.now()) zxwCaptchaStore.delete(k);

  // 简单 SVG 验证码：随机颜色干扰线 + 文字
  const colors = ['#4a6fa5', '#c9556d', '#3a8f6f', '#8a63b8', '#c7893b'];
  const lines = [];
  for (let i = 0; i < 4; i++) {
    const x1 = Math.random() * 100, y1 = Math.random() * 40;
    const x2 = Math.random() * 100, y2 = Math.random() * 40;
    lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colors[i % colors.length]}" stroke-width="1" opacity="0.6"/>`);
  }
  let chars = '';
  for (let i = 0; i < text.length; i++) {
    const c = colors[Math.floor(Math.random() * colors.length)];
    const rot = (Math.random() * 30 - 15).toFixed(1);
    chars += `<text x="${12 + i * 22}" y="27" font-size="22" font-family="Arial" fill="${c}" font-weight="bold" transform="rotate(${rot} ${12 + i * 22} 27)">${text[i]}</text>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="40"><rect width="110" height="40" fill="#f2f4f8" rx="4"/>${lines.join('')}${chars}</svg>`;
  console.log('生成验证码 id=' + id + ' 文本=' + text);
  res.json({ code: 0, msg: 'ok', data: { captchaId: id, svg } });
}

// POST /api/user/register 注册
async function zxwRegister(req, res) {
  try {
    const { username, password, nickname, captchaId, captchaText } = req.body || {};
    if (zxwDemoMode) {
      // 演示模式：任意输入即可注册，重复用户名提示直接登录
      if (!username || !String(username).trim()) return res.json({ code: 1001, msg: '请输入用户名', data: null });
      const demoName = String(username).trim();
      const [dup] = await zxwPool.query('SELECT zxw_id FROM zxw_user WHERE zxw_username = ?', [demoName]);
      if (dup.length > 0) return res.json({ code: 0, msg: '该用户名已存在，可直接登录', data: { username: demoName } });
      const demoSalt = crypto.randomBytes(4).toString('hex');
      const demoMd5 = zxwMd5(password || '123456', demoSalt);
      const [demoResult] = await zxwPool.query(
        'INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES (?,?,?,?,?)',
        [demoName, demoMd5, demoSalt, nickname || demoName, 'user']
      );
      console.log('演示模式注册成功：id=' + demoResult.insertId + ' username=' + demoName);
      return res.json({ code: 0, msg: '注册成功，请登录', data: { id: demoResult.insertId, username: demoName } });
    }
    if (!username || !password) return res.json({ code: 1001, msg: '用户名和密码不能为空', data: null });
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return res.json({ code: 1002, msg: '用户名需为 3~20 位字母数字下划线', data: null });
    if (String(password).length < 6) return res.json({ code: 1003, msg: '密码至少 6 位', data: null });
    // 验证码校验
    const cap = zxwCaptchaStore.get(captchaId);
    if (!cap || cap.expire < Date.now()) return res.json({ code: 1004, msg: '验证码已过期，请刷新后重试', data: null });
    if ((captchaText || '').toUpperCase() !== cap.text) return res.json({ code: 1005, msg: '验证码错误', data: null });
    zxwCaptchaStore.delete(captchaId);

    const [exists] = await zxwPool.query('SELECT zxw_id FROM zxw_user WHERE zxw_username = ?', [username]);
    if (exists.length > 0) return res.json({ code: 1006, msg: '用户名已存在', data: null });

    const salt = crypto.randomBytes(4).toString('hex');
    const md5 = zxwMd5(password, salt);
    const [result] = await zxwPool.query(
      'INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES (?,?,?,?,?)',
      [username, md5, salt, nickname || username, 'user']
    );
    console.log('注册成功：id=' + result.insertId + ' username=' + username);
    res.json({ code: 0, msg: '注册成功，请登录', data: { id: result.insertId, username } });
  } catch (err) {
    console.error('注册失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/user/login 登录（登录态保持：生成 token 并入库）
async function zxwLogin(req, res) {
  try {
    const { username, password, captchaId, captchaText } = req.body || {};
    if (zxwDemoMode) {
      // 演示模式：任意输入即可登录，用户不存在时自动创建账号
      if (!username || !String(username).trim()) return res.json({ code: 1001, msg: '请输入用户名', data: null });
      const demoName = String(username).trim();
      const [demoRows] = await zxwPool.query('SELECT * FROM zxw_user WHERE zxw_username = ? LIMIT 1', [demoName]);
      let demoUser = demoRows[0];
      if (!demoUser) {
        const demoSalt = crypto.randomBytes(4).toString('hex');
        const demoMd5 = zxwMd5(password || '123456', demoSalt);
        const [demoResult] = await zxwPool.query(
          'INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES (?,?,?,?,?)',
          [demoName, demoMd5, demoSalt, demoName, 'user']
        );
        console.log('演示模式自动注册：id=' + demoResult.insertId + ' username=' + demoName);
        demoUser = {
          zxw_id: demoResult.insertId, zxw_username: demoName, zxw_nickname: demoName,
          zxw_avatar: '/images/avatar-girl.jpg', zxw_role: 'user'
        };
      }
      const demoToken = crypto.randomBytes(24).toString('hex');
      await zxwPool.query('UPDATE zxw_user SET zxw_token = ? WHERE zxw_id = ?', [demoToken, demoUser.zxw_id]);
      console.log('登录成功（演示模式）：' + demoName + ' token=' + demoToken.slice(0, 8) + '...');
      return res.json({
        code: 0, msg: '登录成功',
        data: {
          token: demoToken, id: demoUser.zxw_id, username: demoUser.zxw_username,
          nickname: demoUser.zxw_nickname, avatar: demoUser.zxw_avatar, role: demoUser.zxw_role
        }
      });
    }
    if (!username || !password) return res.json({ code: 1001, msg: '用户名和密码不能为空', data: null });
    // 验证码校验
    const cap = zxwCaptchaStore.get(captchaId);
    if (!cap || cap.expire < Date.now()) return res.json({ code: 1004, msg: '验证码已过期，请刷新后重试', data: null });
    if ((captchaText || '').toUpperCase() !== cap.text) return res.json({ code: 1005, msg: '验证码错误', data: null });
    zxwCaptchaStore.delete(captchaId);

    const [rows] = await zxwPool.query('SELECT * FROM zxw_user WHERE zxw_username = ? LIMIT 1', [username]);
    if (rows.length === 0) return res.json({ code: 2001, msg: '用户不存在', data: null });
    const user = rows[0];
    const md5 = zxwMd5(password, user.zxw_salt);
    if (md5 !== user.zxw_password_md5) return res.json({ code: 2002, msg: '密码错误', data: null });

    // 生成 token 并保存到数据库（登录态保持）
    const token = crypto.randomBytes(24).toString('hex');
    await zxwPool.query('UPDATE zxw_user SET zxw_token = ? WHERE zxw_id = ?', [token, user.zxw_id]);
    console.log('登录成功：' + username + ' token=' + token.slice(0, 8) + '...');
    res.json({
      code: 0, msg: '登录成功',
      data: {
        token, id: user.zxw_id, username: user.zxw_username,
        nickname: user.zxw_nickname, avatar: user.zxw_avatar, role: user.zxw_role
      }
    });
  } catch (err) {
    console.error('登录失败：', err.message);
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// POST /api/user/logout 退出登录（清除 token）
async function zxwLogout(req, res) {
  try {
    const auth = req.headers['authorization'] || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (token) await zxwPool.query('UPDATE zxw_user SET zxw_token = NULL WHERE zxw_token = ?', [token]);
    res.json({ code: 0, msg: '已退出登录', data: null });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

// GET /api/user/profile 获取当前登录用户信息（需要 token）
async function zxwProfile(req, res) {
  res.json({ code: 0, msg: 'ok', data: req.zxwUser });
}

// GET /api/user/itinerary 获取当前用户的行程清单（演示数据 + 消息数统计）
async function zxwItinerary(req, res) {
  try {
    const [msgRows] = await zxwPool.query(
      'SELECT COUNT(*) AS total FROM zxw_message WHERE zxw_to_user_id = ?', [req.zxwUser.zxw_id]
    );
    res.json({
      code: 0, msg: 'ok',
      data: {
        messageCount: msgRows[0].total,
        nickname: req.zxwUser.zxw_nickname
      }
    });
  } catch (err) {
    res.json({ code: 500, msg: '服务器错误：' + err.message, data: null });
  }
}

module.exports = { zxwCaptcha, zxwRegister, zxwLogin, zxwLogout, zxwProfile, zxwItinerary };
