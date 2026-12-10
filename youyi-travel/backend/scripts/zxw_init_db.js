/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-09 | 大模型：GLM-5.3-Flash
  说明：一次性建库脚本：创建 8 张表并插入测试数据（每表 >= 8 条），
        SQL 同时追加写入 backend/zxw_database.md 以便在新机器上重建数据库。
*/
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { zxwPool } = require('../config/zxw_db');

function zxwMd5(pwd, salt) {
  return crypto.createHash('md5').update(pwd + salt).digest('hex');
}

const zxwSqlStatements = [];

function zxwLog(sql) {
  zxwSqlStatements.push(sql);
}

async function zxwMain() {
  // 1. 用户表
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_message`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_post`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_hotel`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_city`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_chat_msg`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_chat_session`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_kb_doc`);
  await zxwPool.query(`DROP TABLE IF EXISTS zxw_user`);
  zxwLog(`DROP TABLE IF EXISTS zxw_user;`);

  await zxwPool.query(`CREATE TABLE zxw_user (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_username VARCHAR(50) NOT NULL UNIQUE COMMENT '登录名',
    zxw_password_md5 CHAR(32) NOT NULL COMMENT 'md5(密码+盐)',
    zxw_salt CHAR(8) NOT NULL COMMENT '随机盐',
    zxw_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
    zxw_avatar VARCHAR(255) DEFAULT '/images/avatar-girl.jpg' COMMENT '头像',
    zxw_role VARCHAR(10) DEFAULT 'user' COMMENT '角色 user/admin',
    zxw_token VARCHAR(64) DEFAULT NULL COMMENT '登录令牌',
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';`);
  zxwLog(`CREATE TABLE zxw_user (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_username VARCHAR(50) NOT NULL UNIQUE COMMENT '登录名',
  zxw_password_md5 CHAR(32) NOT NULL COMMENT 'md5(密码+盐)',
  zxw_salt CHAR(8) NOT NULL COMMENT '随机盐',
  zxw_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  zxw_avatar VARCHAR(255) DEFAULT '/images/avatar-girl.jpg' COMMENT '头像',
  zxw_role VARCHAR(10) DEFAULT 'user' COMMENT '角色 user/admin',
  zxw_token VARCHAR(64) DEFAULT NULL COMMENT '登录令牌',
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwUsers = [
    ['admin', 'admin888', '管理员', 'admin'],
    ['zhangxw', 'zxw123456', '张曦文', 'user'],
    ['lisi', '123456', '李四', 'user'],
    ['wangwu', '123456', '王五', 'user'],
    ['zhaoliu', '123456', '赵六', 'user'],
    ['sunqi', '123456', '孙七', 'user'],
    ['zhouba', '123456', '周八', 'user'],
    ['wujiu', '123456', '吴九', 'user']
  ];
  for (const [u, p, n, r] of zxwUsers) {
    const salt = crypto.randomBytes(4).toString('hex');
    const md5 = zxwMd5(p, salt);
    await zxwPool.query(
      'INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES (?,?,?,?,?)',
      [u, md5, salt, n, r]
    );
    zxwLog(`INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('${u}', '${md5}', '${salt}', '${n}', '${r}');`);
  }

  // 2. 城市/分类表
  await zxwPool.query(`CREATE TABLE zxw_city (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_name VARCHAR(50) NOT NULL COMMENT '城市名',
    zxw_tag VARCHAR(20) DEFAULT 'city' COMMENT '分类标签 city/nature/food',
    zxw_cover VARCHAR(255) COMMENT '封面图',
    zxw_description VARCHAR(500) COMMENT '简介'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='城市/分类表';`);
  zxwLog(`CREATE TABLE zxw_city (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_name VARCHAR(50) NOT NULL,
  zxw_tag VARCHAR(20) DEFAULT 'city',
  zxw_cover VARCHAR(255),
  zxw_description VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwCities = [
    ['杭州', 'city', '/images/water-town.jpg', '江南水乡代表城市，西湖美景闻名天下'],
    ['苏州', 'city', '/images/water-town.jpg', '园林之城，小桥流水人家的典范'],
    ['北京', 'city', '/images/city-palace.jpg', '千年古都，故宫长城气势恢宏'],
    ['三亚', 'nature', '/images/beach-coast.jpg', '热带海滨度假天堂，阳光沙滩椰林'],
    ['呼伦贝尔', 'nature', '/images/grassland.jpg', '辽阔草原，体验游牧风情'],
    ['成都', 'food', '/images/food.jpg', '美食之都，火锅串串不容错过'],
    ['西安', 'food', '/images/food.jpg', '十三朝古都，肉夹馍羊肉泡馍闻名'],
    ['大理', 'nature', '/images/banner-ink.jpg', '苍山洱海，风花雪月的浪漫之地']
  ];
  for (const c of zxwCities) {
    await zxwPool.query('INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES (?,?,?,?)', c);
    zxwLog(`INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('${c[0]}', '${c[1]}', '${c[2]}', '${c[3]}');`);
  }

  // 3. 酒店表
  await zxwPool.query(`CREATE TABLE zxw_hotel (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_name VARCHAR(100) NOT NULL COMMENT '酒店名',
    zxw_city VARCHAR(50) NOT NULL COMMENT '所在城市',
    zxw_category VARCHAR(20) DEFAULT '度假' COMMENT '类型：度假/商务/民宿/温泉',
    zxw_price DECIMAL(10,2) NOT NULL COMMENT '每晚价格',
    zxw_rating DECIMAL(2,1) DEFAULT 4.5 COMMENT '评分',
    zxw_image VARCHAR(255) COMMENT '封面图',
    zxw_address VARCHAR(255) COMMENT '详细地址',
    zxw_description TEXT COMMENT '酒店介绍'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='酒店表';`);
  zxwLog(`CREATE TABLE zxw_hotel (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_name VARCHAR(100) NOT NULL,
  zxw_city VARCHAR(50) NOT NULL,
  zxw_category VARCHAR(20) DEFAULT '度假',
  zxw_price DECIMAL(10,2) NOT NULL,
  zxw_rating DECIMAL(2,1) DEFAULT 4.5,
  zxw_image VARCHAR(255),
  zxw_address VARCHAR(255),
  zxw_description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwHotels = [
    ['西湖畔精品民宿', '杭州', '民宿', 388, 4.8, '/images/hotel-lobby.jpg', '杭州市西湖区龙井路', '紧邻西湖的江南庭院式民宿，推窗即是湖景。'],
    ['千岛湖度假酒店', '杭州', '度假', 698, 4.7, '/images/hotel-resort.jpg', '杭州市淳安县千岛湖镇', '坐拥千岛湖一线湖景，含无边泳池与亲子乐园。'],
    ['园林雅居酒店', '苏州', '度假', 528, 4.6, '/images/hotel-lobby.jpg', '苏州市姑苏区平江路', '苏式园林风格酒店，步行可达拙政园。'],
    ['王府井商务酒店', '北京', '商务', 458, 4.5, '/images/hotel-room.jpg', '北京市东城区王府井大街', '地处核心商圈，交通便捷，适合商旅出行。'],
    ['三亚湾海景度假村', '三亚', '度假', 888, 4.9, '/images/hotel-resort.jpg', '三亚市三亚湾路', '一线海景，私人沙滩，性价比极高的度假村。'],
    ['草原星空帐篷营地', '呼伦贝尔', '民宿', 399, 4.4, '/images/grassland.jpg', '呼伦贝尔市陈巴尔虎旗', '躺在帐篷里数星星，体验草原牧歌生活。'],
    ['锦里温泉酒店', '成都', '温泉', 668, 4.7, '/images/hotel-twin.jpg', '成都市都江堰市', '天然温泉入户，含特色川式药浴。'],
    ['古城印象客栈', '西安', '民宿', 268, 4.5, '/images/hotel-room.jpg', '西安市碑林区钟楼旁', '钟鼓楼近在咫尺，复古中式装修。'],
    ['洱海湖畔客栈', '大理', '民宿', 328, 4.6, '/images/hotel-lobby.jpg', '大理市双廊镇', '面朝洱海，春暖花开，露台观日出绝佳。'],
    ['三亚海棠湾亲子酒店', '三亚', '度假', 1088, 4.8, '/images/hotel-twin.jpg', '三亚市海棠区', '亲子设施齐全，含水乐园与儿童俱乐部。']
  ];
  for (const h of zxwHotels) {
    await zxwPool.query('INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES (?,?,?,?,?,?,?,?)', h);
    zxwLog(`INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('${h[0]}', '${h[1]}', '${h[2]}', ${h[3]}, ${h[4]}, '${h[5]}', '${h[6]}', '${h[7]}');`);
  }

  // 4. 社区帖子表
  await zxwPool.query(`CREATE TABLE zxw_post (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_user_id INT NOT NULL,
    zxw_title VARCHAR(100) NOT NULL,
    zxw_content TEXT NOT NULL,
    zxw_image VARCHAR(255),
    zxw_likes INT DEFAULT 0,
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zxw_user_id) REFERENCES zxw_user(zxw_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='社区帖子表';`);
  zxwLog(`CREATE TABLE zxw_post (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_user_id INT NOT NULL,
  zxw_title VARCHAR(100) NOT NULL,
  zxw_content TEXT NOT NULL,
  zxw_image VARCHAR(255),
  zxw_likes INT DEFAULT 0,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_user_id) REFERENCES zxw_user(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwPosts = [
    [1, '西湖一日游全攻略', '断桥残雪、雷峰夕照一个不落，附详细路线和避坑指南！', '/images/water-town.jpg', 56],
    [2, '三亚五天四晚亲子游', '海棠湾亲子酒店太棒了，孩子玩到不想回家。', '/images/beach-coast.jpg', 43],
    [3, '呼伦贝尔草原自驾记', '六天两千公里，草原、湿地、驯鹿，一路都是风景。', '/images/grassland.jpg', 61],
    [4, '成都美食打卡清单', '三天吃了九顿火锅，附上本地人才去的苍蝇馆子名单。', '/images/food.jpg', 77],
    [5, '故宫深度游览路线', '避开人流的故宫路线，冷宫和角楼咖啡都打卡了。', '/images/city-palace.jpg', 35],
    [6, '大理环洱海骑行', '租了辆小电驴环洱海，双廊的日出美到词穷。', '/images/banner-ink.jpg', 49],
    [7, '苏州园林摄影技巧', '用手机也能拍出园林大片，构图思路全分享。', '/images/water-town.jpg', 28],
    [8, '西安城墙夜骑体验', '晚上八点的城墙骑行，凉风配夜景，太惬意了。', '/images/city-palace.jpg', 32]
  ];
  for (const p of zxwPosts) {
    await zxwPool.query('INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (?,?,?,?,?)', p);
    zxwLog(`INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (${p[0]}, '${p[1]}', '${p[2]}', '${p[3]}', ${p[4]});`);
  }

  // 5. 消息表
  await zxwPool.query(`CREATE TABLE zxw_message (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_from_user_id INT NOT NULL,
    zxw_to_user_id INT NOT NULL,
    zxw_content VARCHAR(500) NOT NULL,
    zxw_is_read TINYINT DEFAULT 0 COMMENT '0未读 1已读',
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zxw_from_user_id) REFERENCES zxw_user(zxw_id),
    FOREIGN KEY (zxw_to_user_id) REFERENCES zxw_user(zxw_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='私信消息表';`);
  zxwLog(`CREATE TABLE zxw_message (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_from_user_id INT NOT NULL,
  zxw_to_user_id INT NOT NULL,
  zxw_content VARCHAR(500) NOT NULL,
  zxw_is_read TINYINT DEFAULT 0,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_from_user_id) REFERENCES zxw_user(zxw_id),
  FOREIGN KEY (zxw_to_user_id) REFERENCES zxw_user(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwMessages = [
    [1, 2, '欢迎加入逸游旅行，祝你玩得开心！'],
    [2, 1, '谢谢，期待你们的草原路线！'],
    [3, 2, '你发布的西湖攻略太详细了！'],
    [4, 5, '成都那份美食清单求带走~'],
    [5, 4, '已经收藏啦，下个月出发。'],
    [6, 3, '大理骑行租电瓶车大概多少钱一天？'],
    [7, 6, '双廊日出最佳机位在码头东侧。'],
    [8, 2, '西安城墙夜骑门票需要预约吗？']
  ];
  for (const m of zxwMessages) {
    await zxwPool.query('INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (?,?,?,1)', m);
    zxwLog(`INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (${m[0]}, ${m[1]}, '${m[2]}', 1);`);
  }

  // 6. AI 会话表
  await zxwPool.query(`CREATE TABLE zxw_chat_session (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_user_id INT DEFAULT NULL COMMENT '归属用户，游客为空',
    zxw_title VARCHAR(100) DEFAULT '新对话' COMMENT '会话标题',
    zxw_summary TEXT COMMENT '历史压缩摘要',
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 聊天会话表';`);
  zxwLog(`CREATE TABLE zxw_chat_session (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_user_id INT DEFAULT NULL,
  zxw_title VARCHAR(100) DEFAULT '新对话',
  zxw_summary TEXT,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwSessions = [
    [1, '杭州两日游咨询', null],
    [2, '三亚亲子游规划', null],
    [3, '呼伦贝尔自驾答疑', null],
    [4, '成都美食推荐', null],
    [5, '故宫门票问题', null],
    [6, '大理住宿咨询', null],
    [7, '苏州园林攻略', null],
    [8, '西安三日行程', null]
  ];
  for (const s of zxwSessions) {
    await zxwPool.query('INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (?,?,?)', s);
    zxwLog(`INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (${s[0]}, '${s[1]}', NULL);`);
  }

  // 7. AI 消息表
  await zxwPool.query(`CREATE TABLE zxw_chat_msg (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_session_id INT NOT NULL,
    zxw_role VARCHAR(10) NOT NULL COMMENT 'user/assistant',
    zxw_content TEXT NOT NULL,
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zxw_session_id) REFERENCES zxw_chat_session(zxw_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI 聊天消息表';`);
  zxwLog(`CREATE TABLE zxw_chat_msg (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_session_id INT NOT NULL,
  zxw_role VARCHAR(10) NOT NULL,
  zxw_content TEXT NOT NULL,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_session_id) REFERENCES zxw_chat_session(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwChatMsgs = [
    [1, 'user', '杭州两日游怎么安排比较好？'],
    [1, 'assistant', '建议第一天游西湖（断桥-白堤-雷峰塔），第二天灵隐寺+西溪湿地，晚上去河坊街。'],
    [2, 'user', '三亚适合带3岁孩子玩吗？'],
    [2, 'assistant', '非常适合，海棠湾的亲子酒店有儿童俱乐部和水乐园，注意防晒就好。'],
    [3, 'user', '呼伦贝尔自驾需要注意什么？'],
    [3, 'assistant', '注意加油站间距大要提前加油，草原昼夜温差大带外套，爱护草场不随意下道。'],
    [4, 'user', '成都有哪些必吃美食？'],
    [4, 'assistant', '火锅、串串香、担担面、龙抄手、钟水饺，还可以去建设路小吃街。']
  ];
  for (const m of zxwChatMsgs) {
    await zxwPool.query('INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (?,?,?)', m);
    zxwLog(`INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (${m[0]}, '${m[1]}', '${m[2]}');`);
  }

  // 8. RAG 知识库文档表
  await zxwPool.query(`CREATE TABLE zxw_kb_doc (
    zxw_id INT AUTO_INCREMENT PRIMARY KEY,
    zxw_filename VARCHAR(255) NOT NULL COMMENT '文件名',
    zxw_content MEDIUMTEXT NOT NULL COMMENT '解析后的全文',
    zxw_chunks MEDIUMTEXT COMMENT '切分后的 JSON',
    zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RAG 知识库文档表';`);
  zxwLog(`CREATE TABLE zxw_kb_doc (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_filename VARCHAR(255) NOT NULL,
  zxw_content MEDIUMTEXT NOT NULL,
  zxw_chunks MEDIUMTEXT,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  const zxwKbDocs = [
    ['kb1796280359730.json', '{"name":"逸游旅行测试知识","tags":["测试"]}', '[{"text":"逸游旅行测试知识，tags:[测试]"}]'],
    ['杭州旅游指南.txt', '西湖十景包括苏堤春晓、曲院风荷、平湖秋月、断桥残雪等。灵隐寺始建于东晋，是江南名刹。', '[{"text":"西湖十景包括苏堤春晓、曲院风荷、平湖秋月、断桥残雪等。"},{"text":"灵隐寺始建于东晋，是江南名刹。"}]'],
    ['三亚度假须知.txt', '三亚最佳旅游时间为10月至次年4月。海棠湾适合亲子，亚龙湾适合潜水。防晒霜建议SPF50+。', '[{"text":"三亚最佳旅游时间为10月至次年4月。"},{"text":"海棠湾适合亲子，亚龙湾适合潜水。"},{"text":"防晒霜建议SPF50+。"}]'],
    ['呼伦贝尔自驾攻略.txt', '草原公路加油站间距可达100公里以上，务必提前加满油。7-8月为最佳旅游季节，可体验那达慕大会。', '[{"text":"草原公路加油站间距可达100公里以上，务必提前加满油。"},{"text":"7-8月为最佳旅游季节，可体验那达慕大会。"}]'],
    ['成都美食地图.txt', '建设路小吃街、玉林路、奎星楼街是本地人常去的美食街区。火锅推荐鸳鸯锅微辣起步。', '[{"text":"建设路小吃街、玉林路、奎星楼街是本地人常去的美食街区。"},{"text":"火锅推荐鸳鸯锅微辣起步。"}]'],
    ['故宫游览手册.txt', '故宫周一闭馆（法定节假日除外），需提前在官方渠道实名预约购票。建议从午门进神武门出。', '[{"text":"故宫周一闭馆（法定节假日除外），需提前实名预约购票。"},{"text":"建议从午门进神武门出。"}]'],
    ['大理环海路线.txt', '环洱海一圈约128公里，骑行建议分段完成。双廊日出机位推荐码头东侧，喜洲有著名稻田景观。', '[{"text":"环洱海一圈约128公里，骑行建议分段完成。"},{"text":"双廊日出机位推荐码头东侧。"},{"text":"喜洲有著名稻田景观。"}]'],
    ['西安城墙须知.txt', '城墙开放时间为8:00-22:00，可租自行车环城骑行，全程13.74公里。夜间骑行建议选择南门段。', '[{"text":"城墙开放时间为8:00-22:00，可租自行车环城骑行，全程13.74公里。"},{"text":"夜间骑行建议选择南门段。"}]']
  ];
  for (const k of zxwKbDocs) {
    await zxwPool.query('INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES (?,?,?)', k);
    zxwLog(`INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('${k[0]}', '${k[1].replace(/'/g, "''")}', '${k[2].replace(/'/g, "''")}');`);
  }

  fs.writeFileSync(
    path.join(__dirname, '..', 'zxw_database_append.sql'),
    zxwSqlStatements.join('\n') + '\n',
    'utf8'
  );
  console.log('建库完成，SQL 已写入 zxw_database_append.sql');
  await zxwPool.end();
}

zxwMain().catch(err => {
  console.error('建库失败：', err.message);
  process.exit(1);
});
