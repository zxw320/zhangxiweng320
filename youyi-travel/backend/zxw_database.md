# 数据库记录（追加写入，禁止覆盖；仅凭本文件可在新机器上完整重建数据库）

## 2026-12-09 建库

```sql
CREATE DATABASE IF NOT EXISTS zxw_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

## 2026-12-09 建表并插入测试数据（8 张表：zxw_user/zxw_city/zxw_hotel/zxw_post/zxw_message/zxw_chat_session/zxw_chat_msg/zxw_kb_doc，每表 >= 8 条）
```sql
DROP TABLE IF EXISTS zxw_user;
CREATE TABLE zxw_user (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_username VARCHAR(50) NOT NULL UNIQUE COMMENT '登录名',
  zxw_password_md5 CHAR(32) NOT NULL COMMENT 'md5(密码+盐)',
  zxw_salt CHAR(8) NOT NULL COMMENT '随机盐',
  zxw_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  zxw_avatar VARCHAR(255) DEFAULT '/images/avatar-girl.jpg' COMMENT '头像',
  zxw_role VARCHAR(10) DEFAULT 'user' COMMENT '角色 user/admin',
  zxw_token VARCHAR(64) DEFAULT NULL COMMENT '登录令牌',
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('admin', '1611dda749fd01071b89989aa2e8a09b', 'e5ab664d', '管理员', 'admin');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('zhangxw', '553c570156aa78c62960a74b6d8b6f8f', '1ddcc1d5', '张曦文', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('lisi', '14b01458e86e12f31a87d4ba66cd6653', 'a2acbcda', '李四', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('wangwu', 'dc33c6045cec23dc3609be2163e1a90d', 'ce8e8e26', '王五', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('zhaoliu', 'd8360bb660e760ada1f31ba76a1e5184', '9e8ceefd', '赵六', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('sunqi', 'be8c0dd3992582cc06c730151bdcd84d', '61aab8c1', '孙七', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('zhouba', '62f6430101486d7cfa1d88676b364151', '48d96faa', '周八', 'user');
INSERT INTO zxw_user (zxw_username, zxw_password_md5, zxw_salt, zxw_nickname, zxw_role) VALUES ('wujiu', 'a817e4487f90a5df480ebb46662e6f79', '846b1d7f', '吴九', 'user');
CREATE TABLE zxw_city (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_name VARCHAR(50) NOT NULL,
  zxw_tag VARCHAR(20) DEFAULT 'city',
  zxw_cover VARCHAR(255),
  zxw_description VARCHAR(500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('杭州', 'city', '/images/water-town.jpg', '江南水乡代表城市，西湖美景闻名天下');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('苏州', 'city', '/images/water-town.jpg', '园林之城，小桥流水人家的典范');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('北京', 'city', '/images/city-palace.jpg', '千年古都，故宫长城气势恢宏');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('三亚', 'nature', '/images/beach-coast.jpg', '热带海滨度假天堂，阳光沙滩椰林');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('呼伦贝尔', 'nature', '/images/grassland.jpg', '辽阔草原，体验游牧风情');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('成都', 'food', '/images/food.jpg', '美食之都，火锅串串不容错过');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('西安', 'food', '/images/food.jpg', '十三朝古都，肉夹馍羊肉泡馍闻名');
INSERT INTO zxw_city (zxw_name, zxw_tag, zxw_cover, zxw_description) VALUES ('大理', 'nature', '/images/banner-ink.jpg', '苍山洱海，风花雪月的浪漫之地');
CREATE TABLE zxw_hotel (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_name VARCHAR(100) NOT NULL,
  zxw_city VARCHAR(50) NOT NULL,
  zxw_category VARCHAR(20) DEFAULT '度假',
  zxw_price DECIMAL(10,2) NOT NULL,
  zxw_rating DECIMAL(2,1) DEFAULT 4.5,
  zxw_image VARCHAR(255),
  zxw_address VARCHAR(255),
  zxw_description TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('西湖畔精品民宿', '杭州', '民宿', 388, 4.8, '/images/hotel-lobby.jpg', '杭州市西湖区龙井路', '紧邻西湖的江南庭院式民宿，推窗即是湖景。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('千岛湖度假酒店', '杭州', '度假', 698, 4.7, '/images/hotel-resort.jpg', '杭州市淳安县千岛湖镇', '坐拥千岛湖一线湖景，含无边泳池与亲子乐园。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('园林雅居酒店', '苏州', '度假', 528, 4.6, '/images/hotel-lobby.jpg', '苏州市姑苏区平江路', '苏式园林风格酒店，步行可达拙政园。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('王府井商务酒店', '北京', '商务', 458, 4.5, '/images/hotel-room.jpg', '北京市东城区王府井大街', '地处核心商圈，交通便捷，适合商旅出行。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('三亚湾海景度假村', '三亚', '度假', 888, 4.9, '/images/hotel-resort.jpg', '三亚市三亚湾路', '一线海景，私人沙滩，性价比极高的度假村。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('草原星空帐篷营地', '呼伦贝尔', '民宿', 399, 4.4, '/images/grassland.jpg', '呼伦贝尔市陈巴尔虎旗', '躺在帐篷里数星星，体验草原牧歌生活。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('锦里温泉酒店', '成都', '温泉', 668, 4.7, '/images/hotel-twin.jpg', '成都市都江堰市', '天然温泉入户，含特色川式药浴。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('古城印象客栈', '西安', '民宿', 268, 4.5, '/images/hotel-room.jpg', '西安市碑林区钟楼旁', '钟鼓楼近在咫尺，复古中式装修。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('洱海湖畔客栈', '大理', '民宿', 328, 4.6, '/images/hotel-lobby.jpg', '大理市双廊镇', '面朝洱海，春暖花开，露台观日出绝佳。');
INSERT INTO zxw_hotel (zxw_name, zxw_city, zxw_category, zxw_price, zxw_rating, zxw_image, zxw_address, zxw_description) VALUES ('三亚海棠湾亲子酒店', '三亚', '度假', 1088, 4.8, '/images/hotel-twin.jpg', '三亚市海棠区', '亲子设施齐全，含水乐园与儿童俱乐部。');
CREATE TABLE zxw_post (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_user_id INT NOT NULL,
  zxw_title VARCHAR(100) NOT NULL,
  zxw_content TEXT NOT NULL,
  zxw_image VARCHAR(255),
  zxw_likes INT DEFAULT 0,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_user_id) REFERENCES zxw_user(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (1, '西湖一日游全攻略', '断桥残雪、雷峰夕照一个不落，附详细路线和避坑指南！', '/images/water-town.jpg', 56);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (2, '三亚五天四晚亲子游', '海棠湾亲子酒店太棒了，孩子玩到不想回家。', '/images/beach-coast.jpg', 43);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (3, '呼伦贝尔草原自驾记', '六天两千公里，草原、湿地、驯鹿，一路都是风景。', '/images/grassland.jpg', 61);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (4, '成都美食打卡清单', '三天吃了九顿火锅，附上本地人才去的苍蝇馆子名单。', '/images/food.jpg', 77);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (5, '故宫深度游览路线', '避开人流的故宫路线，冷宫和角楼咖啡都打卡了。', '/images/city-palace.jpg', 35);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (6, '大理环洱海骑行', '租了辆小电驴环洱海，双廊的日出美到词穷。', '/images/banner-ink.jpg', 49);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (7, '苏州园林摄影技巧', '用手机也能拍出园林大片，构图思路全分享。', '/images/water-town.jpg', 28);
INSERT INTO zxw_post (zxw_user_id, zxw_title, zxw_content, zxw_image, zxw_likes) VALUES (8, '西安城墙夜骑体验', '晚上八点的城墙骑行，凉风配夜景，太惬意了。', '/images/city-palace.jpg', 32);
CREATE TABLE zxw_message (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_from_user_id INT NOT NULL,
  zxw_to_user_id INT NOT NULL,
  zxw_content VARCHAR(500) NOT NULL,
  zxw_is_read TINYINT DEFAULT 0,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_from_user_id) REFERENCES zxw_user(zxw_id),
  FOREIGN KEY (zxw_to_user_id) REFERENCES zxw_user(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (1, 2, '欢迎加入逸游旅行，祝你玩得开心！', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (2, 1, '谢谢，期待你们的草原路线！', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (3, 2, '你发布的西湖攻略太详细了！', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (4, 5, '成都那份美食清单求带走~', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (5, 4, '已经收藏啦，下个月出发。', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (6, 3, '大理骑行租电瓶车大概多少钱一天？', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (7, 6, '双廊日出最佳机位在码头东侧。', 1);
INSERT INTO zxw_message (zxw_from_user_id, zxw_to_user_id, zxw_content, zxw_is_read) VALUES (8, 2, '西安城墙夜骑门票需要预约吗？', 1);
CREATE TABLE zxw_chat_session (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_user_id INT DEFAULT NULL,
  zxw_title VARCHAR(100) DEFAULT '新对话',
  zxw_summary TEXT,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (1, '杭州两日游咨询', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (2, '三亚亲子游规划', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (3, '呼伦贝尔自驾答疑', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (4, '成都美食推荐', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (5, '故宫门票问题', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (6, '大理住宿咨询', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (7, '苏州园林攻略', NULL);
INSERT INTO zxw_chat_session (zxw_user_id, zxw_title, zxw_summary) VALUES (8, '西安三日行程', NULL);
CREATE TABLE zxw_chat_msg (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_session_id INT NOT NULL,
  zxw_role VARCHAR(10) NOT NULL,
  zxw_content TEXT NOT NULL,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (zxw_session_id) REFERENCES zxw_chat_session(zxw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (1, 'user', '杭州两日游怎么安排比较好？');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (1, 'assistant', '建议第一天游西湖（断桥-白堤-雷峰塔），第二天灵隐寺+西溪湿地，晚上去河坊街。');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (2, 'user', '三亚适合带3岁孩子玩吗？');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (2, 'assistant', '非常适合，海棠湾的亲子酒店有儿童俱乐部和水乐园，注意防晒就好。');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (3, 'user', '呼伦贝尔自驾需要注意什么？');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (3, 'assistant', '注意加油站间距大要提前加油，草原昼夜温差大带外套，爱护草场不随意下道。');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (4, 'user', '成都有哪些必吃美食？');
INSERT INTO zxw_chat_msg (zxw_session_id, zxw_role, zxw_content) VALUES (4, 'assistant', '火锅、串串香、担担面、龙抄手、钟水饺，还可以去建设路小吃街。');
CREATE TABLE zxw_kb_doc (
  zxw_id INT AUTO_INCREMENT PRIMARY KEY,
  zxw_filename VARCHAR(255) NOT NULL,
  zxw_content MEDIUMTEXT NOT NULL,
  zxw_chunks MEDIUMTEXT,
  zxw_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('kb1796280359730.json', '{"name":"逸游旅行测试知识","tags":["测试"]}', '[{"text":"逸游旅行测试知识，tags:[测试]"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('杭州旅游指南.txt', '西湖十景包括苏堤春晓、曲院风荷、平湖秋月、断桥残雪等。灵隐寺始建于东晋，是江南名刹。', '[{"text":"西湖十景包括苏堤春晓、曲院风荷、平湖秋月、断桥残雪等。"},{"text":"灵隐寺始建于东晋，是江南名刹。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('三亚度假须知.txt', '三亚最佳旅游时间为10月至次年4月。海棠湾适合亲子，亚龙湾适合潜水。防晒霜建议SPF50+。', '[{"text":"三亚最佳旅游时间为10月至次年4月。"},{"text":"海棠湾适合亲子，亚龙湾适合潜水。"},{"text":"防晒霜建议SPF50+。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('呼伦贝尔自驾攻略.txt', '草原公路加油站间距可达100公里以上，务必提前加满油。7-8月为最佳旅游季节，可体验那达慕大会。', '[{"text":"草原公路加油站间距可达100公里以上，务必提前加满油。"},{"text":"7-8月为最佳旅游季节，可体验那达慕大会。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('成都美食地图.txt', '建设路小吃街、玉林路、奎星楼街是本地人常去的美食街区。火锅推荐鸳鸯锅微辣起步。', '[{"text":"建设路小吃街、玉林路、奎星楼街是本地人常去的美食街区。"},{"text":"火锅推荐鸳鸯锅微辣起步。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('故宫游览手册.txt', '故宫周一闭馆（法定节假日除外），需提前在官方渠道实名预约购票。建议从午门进神武门出。', '[{"text":"故宫周一闭馆（法定节假日除外），需提前实名预约购票。"},{"text":"建议从午门进神武门出。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('大理环海路线.txt', '环洱海一圈约128公里，骑行建议分段完成。双廊日出机位推荐码头东侧，喜洲有著名稻田景观。', '[{"text":"环洱海一圈约128公里，骑行建议分段完成。"},{"text":"双廊日出机位推荐码头东侧。"},{"text":"喜洲有著名稻田景观。"}]');
INSERT INTO zxw_kb_doc (zxw_filename, zxw_content, zxw_chunks) VALUES ('西安城墙须知.txt', '城墙开放时间为8:00-22:00，可租自行车环城骑行，全程13.74公里。夜间骑行建议选择南门段。', '[{"text":"城墙开放时间为8:00-22:00，可租自行车环城骑行，全程13.74公里。"},{"text":"夜间骑行建议选择南门段。"}]');

```

