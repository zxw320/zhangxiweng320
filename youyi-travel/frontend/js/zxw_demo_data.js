/*
  姓名：张曦文 | 学号：24002120320
  时间：2026-12-10 | 大模型：GLM-5.3-Flash
  说明：演示数据与演示接口映射（GitHub Pages 纯静态部署用）。
        后端接口不可用时（fetch 失败 / 响应非 {code,msg,data} 结构），按请求路径
        命中下面的演示数据映射，返回 {code:0, msg:'演示数据', data:...}，
        保证纯静态站点功能完整可演示。
        localStorage.zxw_demo_mode = '1' 可强制开启演示模式（跳过健康探测）。
*/

// ===== 演示模式状态：/api/health 探测失败（或请求回退成功）后置 true =====
var zxwDemoOffline = false;

// ===== 演示用户资料（/api/user/profile 兜底 & 后台用户列表） =====
var zxwDemoProfile = {
  zxw_id: 1, zxw_username: 'admin', zxw_nickname: '张曦文',
  zxw_avatar: 'images/avatar-girl.jpg', zxw_role: 'admin',
  zxw_created_at: '2026-09-01 10:00:00'
};

// ===== 演示酒店（12 条，字段与后端 zxw_hotel 表一致） =====
var zxwDemoHotels = [
  { zxw_id: 1, zxw_name: '三亚湾海景度假村', zxw_city: '三亚', zxw_category: '度假', zxw_price: 888, zxw_rating: 4.9, zxw_image: 'images/hotel-resort.jpg', zxw_address: '三亚市三亚湾路 128 号', zxw_description: '一线海景度假村，私人沙滩、无边泳池与日落吧，步行 3 分钟到海边。' },
  { zxw_id: 2, zxw_name: '三亚海棠湾亲子酒店', zxw_city: '三亚', zxw_category: '亲子', zxw_price: 1088, zxw_rating: 4.8, zxw_image: 'images/beach-coast.jpg', zxw_address: '三亚市海棠区海棠北路 58 号', zxw_description: '海棠湾亲子主题酒店，儿童乐园、水上世界与家庭套房，遛娃省心。' },
  { zxw_id: 3, zxw_name: '三亚亚龙湾温泉山庄', zxw_city: '三亚', zxw_category: '温泉', zxw_price: 668, zxw_rating: 4.7, zxw_image: 'images/hotel-twin.jpg', zxw_address: '三亚市吉阳区亚龙湾国家旅游度假区', zxw_description: '依山面海的园林式温泉山庄，天然温泉泡池 20 余个，适合度假放松。' },
  { zxw_id: 4, zxw_name: '西湖畔精品民宿', zxw_city: '杭州', zxw_category: '民宿', zxw_price: 388, zxw_rating: 4.8, zxw_image: 'images/water-town.jpg', zxw_address: '杭州市西湖区龙井路 21 号', zxw_description: '西湖景区旁的江南庭院民宿，推窗见茶山，步行 10 分钟到断桥。' },
  { zxw_id: 5, zxw_name: '千岛湖湖景度假酒店', zxw_city: '杭州', zxw_category: '度假', zxw_price: 698, zxw_rating: 4.7, zxw_image: 'images/banner-ink.jpg', zxw_address: '杭州市淳安县千岛湖镇梦姑路 99 号', zxw_description: '千岛湖一线湖景，阳台即观湖平台，含双早与自行车骑行券。' },
  { zxw_id: 6, zxw_name: '成都锦里温泉酒店', zxw_city: '成都', zxw_category: '温泉', zxw_price: 668, zxw_rating: 4.7, zxw_image: 'images/hotel-lobby.jpg', zxw_address: '成都市武侯区武侯祠大街 180 号', zxw_description: '毗邻锦里古街与武侯祠，楼下即是小吃街，城市温泉泡池放松身心。' },
  { zxw_id: 7, zxw_name: '成都宽窄巷子精品客栈', zxw_city: '成都', zxw_category: '民宿', zxw_price: 328, zxw_rating: 4.6, zxw_image: 'images/food.jpg', zxw_address: '成都市青羊区宽巷子 26 号', zxw_description: '藏在宽窄巷子里的川西民居客栈，出门就是火锅与串串，逛吃两不误。' },
  { zxw_id: 8, zxw_name: '北京王府井商务酒店', zxw_city: '北京', zxw_category: '商务', zxw_price: 458, zxw_rating: 4.5, zxw_image: 'images/hotel-room.jpg', zxw_address: '北京市东城区王府井大街 200 号', zxw_description: '地铁 1 号线王府井站上盖，步行可达故宫东门，商旅出行首选。' },
  { zxw_id: 9, zxw_name: '南京园林雅居酒店', zxw_city: '南京', zxw_category: '商务', zxw_price: 528, zxw_rating: 4.6, zxw_image: 'images/city-palace.jpg', zxw_address: '南京市秦淮区中山东路 312 号', zxw_description: '民国风情园林酒店，紧邻总统府与南京博物院，闹中取静。' },
  { zxw_id: 10, zxw_name: '南京夫子庙客栈', zxw_city: '南京', zxw_category: '民宿', zxw_price: 298, zxw_rating: 4.5, zxw_image: 'images/hotel-room.jpg', zxw_address: '南京市秦淮区贡院街 152 号', zxw_description: '夫子庙景区内临河客栈，夜游秦淮画舫码头步行 2 分钟。' },
  { zxw_id: 11, zxw_name: '西安钟楼饭店', zxw_city: '西安', zxw_category: '商务', zxw_price: 428, zxw_rating: 4.5, zxw_image: 'images/hotel-room.jpg', zxw_address: '西安市碑林区南大街 110 号', zxw_description: '钟楼地铁口，步行可达回民街与城墙南门，看灯夜景位置极佳。' },
  { zxw_id: 12, zxw_name: '呼伦贝尔草原之星营地', zxw_city: '呼伦贝尔', zxw_category: '度假', zxw_price: 588, zxw_rating: 4.6, zxw_image: 'images/grassland.jpg', zxw_address: '呼伦贝尔市陈巴尔虎旗草原腹地', zxw_description: '草原星空帐篷营地，含骑马体验与篝火晚会，7-8 月最佳。' }
];

// ===== 演示社区帖子（8 条，字段与后端 zxw_post 表一致） =====
var zxwDemoPosts = [
  { zxw_id: 1, zxw_user_id: 2, zxw_title: '住进南京博物院航空航天大学亚朵酒店，这次体验比预期更舒服', zxw_content: '这次入住南京博物院旁的亚朵，整体感受比预期更舒服：房间安静、 DeepSleep 枕头好睡，去博物院步行 5 分钟，性价比很高。', zxw_nickname: '旅见种草', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/hotel-lobby.jpg', zxw_likes: 128, zxw_created_at: '2026-12-08 21:30:00' },
  { zxw_id: 2, zxw_user_id: 3, zxw_title: '西湖一日游全攻略：断桥残雪到雷峰夕照的完美路线', zxw_content: '从断桥残雪出发，沿白堤漫步到孤山，中午楼外楼吃西湖醋鱼，下午乘船到三潭印月，傍晚雷峰塔看夕照收尾。', zxw_nickname: '特特爱旅游', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/water-town.jpg', zxw_likes: 86, zxw_created_at: '2026-12-08 15:20:00' },
  { zxw_id: 3, zxw_user_id: 4, zxw_title: '三亚五天四晚亲子游：海棠湾酒店扎堆，遛娃太省心了', zxw_content: '海棠湾的亲子酒店性价比很高，酒店泳池 + 私人沙滩就能玩两天，再去亚特兰蒂斯水世界和蜈支洲岛，孩子完全不想走。', zxw_nickname: '海边小风', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/beach-coast.jpg', zxw_likes: 64, zxw_created_at: '2026-12-07 20:05:00' },
  { zxw_id: 4, zxw_user_id: 5, zxw_title: '一座牛首山，半部金陵史', zxw_content: '佛顶宫真的震撼，欧式回廊 + 地宫舍利藏馆，拍照出片；山上风车栈道适合慢慢走，建议留足半天时间。', zxw_nickname: '一天到晚游泳的鱼儿', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/city-palace.jpg', zxw_likes: 152, zxw_created_at: '2026-12-06 11:42:00' },
  { zxw_id: 5, zxw_user_id: 6, zxw_title: '谁懂！南京栖霞山枫叶直接夯爆🍁', zxw_content: '十二月初的栖霞山枫叶正红，栖霞寺配红枫随手拍都是大片，登山步道一小时登顶，记得穿防滑鞋。', zxw_nickname: '摆烂小鱼旅行博主', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/banner-ink.jpg', zxw_likes: 99, zxw_created_at: '2026-12-05 17:18:00' },
  { zxw_id: 6, zxw_user_id: 7, zxw_title: '夜泊秦淮：内秦淮河画舫体验，晚风比想象中温柔', zxw_content: '晚上七点从泮池码头上船，两岸灯笼亮起，桨声灯影里的秦淮河名不虚传，全程 50 分钟值得。', zxw_nickname: '江南夜航员', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/water-town.jpg', zxw_likes: 73, zxw_created_at: '2026-12-04 22:00:00' },
  { zxw_id: 7, zxw_user_id: 8, zxw_title: '呼伦贝尔草原自驾 7 天：额尔古纳到满洲里全程记录', zxw_content: '草原公路加油站间距可达 100 公里以上，务必提前加满油；莫日格勒河和黑山头日落是全程高光，住宿推荐草原营地。', zxw_nickname: '草原牧星人', zxw_avatar: 'images/avatar-girl.jpg', zxw_image: 'images/grassland.jpg', zxw_likes: 210, zxw_created_at: '2026-12-03 09:12:00' },
  { zxw_id: 8, zxw_user_id: 2, zxw_title: '成都 48 小时逛吃指南：建设路小吃街永不让人失望', zxw_content: '建设路小吃街、玉林路、奎星楼街一路吃过去，火锅记得鸳鸯锅微辣起步，钵钵鸡和蛋烘糕千万别错过。', zxw_nickname: '熊猫爱串串', zxw_avatar: 'images/mascot-shark.jpg', zxw_image: 'images/food.jpg', zxw_likes: 117, zxw_created_at: '2026-12-02 19:45:00' }
];

// ===== 演示站内消息（8 条，字段与后端 zxw_message 表一致） =====
var zxwDemoMessages = [
  { zxw_id: 1, zxw_nickname: '鸿鹄逸游客服', zxw_avatar: 'images/mascot-shark.jpg', zxw_content: '您预订的三亚湾海景度假村已确认，12 月 20 日入住，凭身份证在前台办理即可。', zxw_is_read: 0, zxw_created_at: '2026-12-09 20:02:00' },
  { zxw_id: 2, zxw_nickname: '行程助手', zxw_avatar: 'images/avatar-girl.jpg', zxw_content: '您的杭州五日行程已生成，包含灵隐寺与西溪湿地，点击查看详情。', zxw_is_read: 0, zxw_created_at: '2026-12-09 18:40:00' },
  { zxw_id: 3, zxw_nickname: '社区小助手', zxw_avatar: 'images/mascot-shark.jpg', zxw_content: '您的帖子《西湖一日游全攻略》收到 32 个新点赞，快去看看吧。', zxw_is_read: 0, zxw_created_at: '2026-12-09 12:15:00' },
  { zxw_id: 4, zxw_nickname: '旅行顾问', zxw_avatar: 'images/avatar-girl.jpg', zxw_content: '呼伦贝尔自驾路线咨询已回复：草原加油站间距大，请提前规划加油点。', zxw_is_read: 0, zxw_created_at: '2026-12-08 21:30:00' },
  { zxw_id: 5, zxw_nickname: '会员中心', zxw_avatar: 'images/mascot-shark.jpg', zxw_content: '恭喜！您已升级为黄金会员，本月积分 +500，可兑换酒店券。', zxw_is_read: 1, zxw_created_at: '2026-12-08 10:00:00' },
  { zxw_id: 6, zxw_nickname: '活动优惠', zxw_avatar: 'images/avatar-girl.jpg', zxw_content: '❄【不负冬日好时光】温泉酒店 5 折券包已发放到您的账户，有效期 7 天。', zxw_is_read: 1, zxw_created_at: '2026-12-07 14:14:00' },
  { zxw_id: 7, zxw_nickname: '酒店管家', zxw_avatar: 'images/mascot-shark.jpg', zxw_content: '退房提醒：请在 12:00 前办理退房，需要延迟退房请在 App 内申请。', zxw_is_read: 1, zxw_created_at: '2026-12-06 08:30:00' },
  { zxw_id: 8, zxw_nickname: '系统通知', zxw_avatar: 'images/avatar-girl.jpg', zxw_content: '您的账号资料已更新成功，如非本人操作请及时联系客服。', zxw_is_read: 1, zxw_created_at: '2026-12-05 16:20:00' }
];

// ===== 演示用户列表（后台管理，8 条，字段与后端 zxw_user 表一致） =====
var zxwDemoUsers = [
  { zxw_id: 1, zxw_username: 'admin', zxw_nickname: '张曦文', zxw_role: 'admin', zxw_avatar: 'images/avatar-girl.jpg', zxw_created_at: '2026-09-01 10:00:00' },
  { zxw_id: 2, zxw_username: 'zhangxiwen', zxw_nickname: '旅见种草', zxw_role: 'user', zxw_avatar: 'images/avatar-girl.jpg', zxw_created_at: '2026-09-12 09:20:00' },
  { zxw_id: 3, zxw_username: 'teteai', zxw_nickname: '特特爱旅游', zxw_role: 'user', zxw_avatar: 'images/mascot-shark.jpg', zxw_created_at: '2026-09-20 14:05:00' },
  { zxw_id: 4, zxw_username: 'haibianxf', zxw_nickname: '海边小风', zxw_role: 'user', zxw_avatar: 'images/avatar-girl.jpg', zxw_created_at: '2026-10-08 11:30:00' },
  { zxw_id: 5, zxw_username: 'yuyuer', zxw_nickname: '一天到晚游泳的鱼儿', zxw_role: 'user', zxw_avatar: 'images/mascot-shark.jpg', zxw_created_at: '2026-10-15 16:45:00' },
  { zxw_id: 6, zxw_username: 'bailanxy', zxw_nickname: '摆烂小鱼旅行博主', zxw_role: 'user', zxw_avatar: 'images/avatar-girl.jpg', zxw_created_at: '2026-10-22 20:10:00' },
  { zxw_id: 7, zxw_username: 'jiangye', zxw_nickname: '江南夜航员', zxw_role: 'user', zxw_avatar: 'images/mascot-shark.jpg', zxw_created_at: '2026-11-02 08:55:00' },
  { zxw_id: 8, zxw_username: 'caoyuanmx', zxw_nickname: '草原牧星人', zxw_role: 'user', zxw_avatar: 'images/avatar-girl.jpg', zxw_created_at: '2026-11-18 19:00:00' }
];

// ===== 演示行程清单（5 条，行程页待办数据） =====
var zxwDemoItineraries = [
  { zxw_text: '预订三亚海棠湾亲子酒店', zxw_date: '12 月 18 日前', zxw_done: true },
  { zxw_text: '购买机票（北京 → 三亚）', zxw_date: '12 月 20 日', zxw_done: false },
  { zxw_text: '准备防晒霜与儿童泳具', zxw_date: '出发前一天', zxw_done: false },
  { zxw_text: '蜈支洲岛一日游订票', zxw_date: '12 月 22 日', zxw_done: false },
  { zxw_text: '第一市场海鲜加工晚餐', zxw_date: '12 月 23 日', zxw_done: false }
];

// ===== 演示知识库文档（7 条，与 backend/zxw_database.md 的 zxw_kb_doc 一致） =====
var zxwDemoKbDocs = [
  { id: 7, name: '西安城墙须知.txt', createdAt: '2026-12-09 10:20:00', chunks: ['城墙开放时间为8:00-22:00，可租自行车环城骑行，全程13.74公里。', '夜间骑行建议选择南门段。'] },
  { id: 6, name: '大理环海路线.txt', createdAt: '2026-12-09 09:35:00', chunks: ['环洱海一圈约128公里，骑行建议分段完成。', '双廊日出机位推荐码头东侧，喜洲有著名稻田景观。'] },
  { id: 5, name: '故宫游览手册.txt', createdAt: '2026-12-08 17:05:00', chunks: ['故宫周一闭馆（法定节假日除外），需提前在官方渠道实名预约购票。', '建议从午门进神武门出。'] },
  { id: 4, name: '成都美食地图.txt', createdAt: '2026-12-08 15:42:00', chunks: ['建设路小吃街、玉林路、奎星楼街是本地人常去的美食街区。', '火锅推荐鸳鸯锅微辣起步。'] },
  { id: 3, name: '呼伦贝尔自驾攻略.txt', createdAt: '2026-12-07 11:18:00', chunks: ['草原公路加油站间距可达100公里以上，务必提前加满油。', '7-8月为最佳旅游季节，可体验那达慕大会。'] },
  { id: 2, name: '三亚度假须知.txt', createdAt: '2026-12-06 20:12:00', chunks: ['三亚最佳旅游时间为10月至次年4月。', '海棠湾适合亲子，亚龙湾适合潜水。', '防晒霜建议SPF50+。'] },
  { id: 1, name: '杭州旅游指南.txt', createdAt: '2026-12-06 09:00:00', chunks: ['西湖十景包括苏堤春晓、曲院风荷、平湖秋月、断桥残雪等。', '灵隐寺始建于东晋，是江南名刹。'] }
];

// ===== 演示 AI 会话（5 个，与后端 zxw_chat_session 一致） =====
var zxwDemoAiSessions = [
  { id: 1, title: '三亚五天四晚亲子游规划', msgCount: 4 },
  { id: 2, title: '杭州西湖两日游路线', msgCount: 3 },
  { id: 3, title: '呼伦贝尔自驾住宿推荐', msgCount: 6 },
  { id: 4, title: '成都美食行程咨询', msgCount: 2 },
  { id: 5, title: '冬季温泉酒店怎么选', msgCount: 5 }
];

// ===== 演示 AI 回复（按关键词命中选择，预置 4 条 + 默认 1 条） =====
var zxwDemoAiReplies = [
  { keys: ['酒店', '住宿', '住哪', '房间', '海景'], reply: '为你推荐几家口碑很好的酒店：\n- **三亚湾海景度假村**（¥888/晚起，评分 4.9）：一线海景，私人沙滩与无边泳池，适合情侣度假。\n- **三亚海棠湾亲子酒店**（¥1088/晚起，评分 4.8）：儿童乐园 + 水上世界，带娃首选。\n- **西湖畔精品民宿**（¥388/晚起，评分 4.8）：步行 10 分钟到断桥，性价比很高。\n告诉我出行时间和预算，我可以帮你进一步筛选～' },
  { keys: ['攻略', '路线', '行程', '玩', '几天', '规划'], reply: '给你一份经典杭州五日行程参考：\n- **D1** 抵达杭州，西湖断桥残雪 → 白堤 → 楼外楼晚餐\n- **D2** 灵隐寺 → 龙井村品茶 → 西溪湿地\n- **D3** 千岛湖一日游，湖景酒店入住\n- **D4** 宋城千古情 → 河坊街夜市\n- **D5** 京杭大运河漫步，返程前带伴手礼\n需要我把这份行程加入你的行程清单吗？' },
  { keys: ['美食', '吃', '餐厅', '小吃', '火锅'], reply: '旅行地美食清单来啦：\n- **杭州**：西湖醋鱼、龙井虾仁、定胜糕，楼外楼老字号必打卡。\n- **成都**：火锅微辣起步，建设路小吃街、玉林路、奎星楼街一路吃过去。\n- **三亚**：第一市场海鲜加工，记得先问价再下单。\n祝你吃得开心～' },
  { keys: ['天气', '穿', '季节', '几月', '带什么'], reply: '出行穿衣建议：\n- **三亚**（10 月~次年 4 月）：短袖为主，海边早晚加薄外套，防晒霜 SPF50+。\n- **杭州**（12 月）：湿冷魔法攻击，羽绒服 + 保暖内衣安排上。\n- **呼伦贝尔**（7~8 月）：白天短袖、早晚长袖，草原昼夜温差大。\n出发前记得再看一眼实时预报哦。' }
];
var zxwDemoAiDefaultReply = '我是逸游旅行的 AI 行程助手（当前为演示模式，回复为预置内容）。\n可以问我：\n- **酒店推荐**：如"三亚有什么好酒店"\n- **行程规划**：如"杭州五天怎么玩"\n- **美食攻略 / 穿衣建议**\n祝你旅途愉快！';

// ===== 演示图像识别结果（3 套轮换，与拍照识景点页字段一致） =====
var zxwDemoVisionResults = [
  { landmark: '三亚海棠湾海岸线', city: '海南 · 三亚', confidence: '96.4%', description: '画面为典型热带海湾：椰林、白沙滩与度假酒店群错落分布，海水呈渐变蓝绿色。', tips: ['适合 10 月~次年 4 月前往，避开台风季', '海棠湾酒店泳池 + 私人沙滩可玩两天', '紫外线强，防晒霜建议 SPF50+'] },
  { landmark: '北京故宫博物院', city: '北京', confidence: '94.8%', description: '画面为明清皇家宫殿建筑群：红墙黄瓦、汉白玉台基与角楼轮廓特征明显。', tips: ['周一闭馆（法定节假日除外）', '需提前在官方渠道实名预约购票', '建议午门进神武门出，中轴游览约 3 小时'] },
  { landmark: '呼伦贝尔大草原', city: '内蒙古 · 呼伦贝尔', confidence: '92.1%', description: '画面为典型温带草原景观：起伏草甸、羊群与远处公路，天际线开阔。', tips: ['7~8 月最佳，可体验那达慕大会', '加油站间距可达 100 公里以上，自驾提前加满油', '昼夜温差大，备冲锋衣或薄羽绒'] }
];

// ===== 演示数据库表概览（与 backend/zxw_database.md 的 8 张表一致） =====
var zxwDemoDbTables = [
  { name: 'zxw_user', desc: '用户表（账号/昵称/角色/token）', rows: 8 },
  { name: 'zxw_city', desc: '城市表（热门目的地/推荐语）', rows: 8 },
  { name: 'zxw_hotel', desc: '酒店表（名称/城市/类型/价格/评分）', rows: 12 },
  { name: 'zxw_post', desc: '社区帖子表（标题/正文/作者/点赞）', rows: 8 },
  { name: 'zxw_message', desc: '站内消息表（发送人/内容/已读状态）', rows: 8 },
  { name: 'zxw_chat_session', desc: 'AI 会话表（会话标题/消息数）', rows: 5 },
  { name: 'zxw_chat_msg', desc: 'AI 消息表（会话明细/角色/内容）', rows: 12 },
  { name: 'zxw_kb_doc', desc: '知识库文档表（文件名/内容/切分片段）', rows: 7 }
];

// ===== 演示 RAG 关键词 → 文档映射 =====
var zxwDemoRagMap = [
  { keys: ['西安', '城墙'], docId: 7 },
  { keys: ['大理', '洱海', '双廊', '喜洲'], docId: 6 },
  { keys: ['故宫', '北京', '预约'], docId: 5 },
  { keys: ['成都', '火锅', '美食', '小吃'], docId: 4 },
  { keys: ['呼伦贝尔', '草原', '那达慕', '自驾'], docId: 3 },
  { keys: ['三亚', '海棠', '亚龙', '防晒', '潜水'], docId: 2 },
  { keys: ['杭州', '西湖', '灵隐', '断桥'], docId: 1 }
];

// ===== 内部工具 =====

// 解析 URL：返回 {path, query}，自动去掉 file:// 场景补全的后端地址前缀
function zxwDemoParseUrl(url) {
  var raw = String(url || '').replace(/^https?:\/\/[^/]+/i, '');
  var qi = raw.indexOf('?');
  var path = qi >= 0 ? raw.slice(0, qi) : raw;
  var query = {};
  if (qi >= 0) {
    raw.slice(qi + 1).split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      query[decodeURIComponent(p[0] || '')] = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    });
  }
  return { path: path, query: query };
}

// 通用分页切片：返回 {list, total, page, totalPages}
function zxwDemoPage(list, query) {
  var page = parseInt(query.page) || 1;
  var size = parseInt(query.pageSize) || 8;
  var totalPages = Math.max(1, Math.ceil(list.length / size));
  if (page > totalPages) page = totalPages;
  return {
    list: list.slice((page - 1) * size, page * size),
    total: list.length, page: page, totalPages: totalPages
  };
}

// 按字段取下一个自增 id
function zxwDemoNextId(arr) {
  var max = 0;
  arr.forEach(function (x) { if (x.zxw_id > max) max = x.zxw_id; });
  return max + 1;
}

// 当前演示登录用户（localStorage 优先）
function zxwDemoCurrentUser() {
  try { return JSON.parse(localStorage.getItem('zxw_user') || 'null'); }
  catch (e) { return null; }
}

// 管理后台实体的关键词过滤
function zxwDemoFilter(arr, kw, fields) {
  if (!kw) return arr;
  return arr.filter(function (x) {
    return fields.some(function (f) { return String(x[f] || '').indexOf(kw) !== -1; });
  });
}

// 后台酒店表单数据 → 演示酒店对象
function zxwDemoMapHotel(b) {
  return {
    zxw_name: b.name || '', zxw_city: b.city || '', zxw_category: b.category || '度假',
    zxw_price: Number(b.price) || 0, zxw_rating: Number(b.rating) || 4.5,
    zxw_image: b.image || 'images/hotel-room.jpg', zxw_address: b.address || '',
    zxw_description: b.description || ''
  };
}

// AI 回复选择：按最后一条用户消息的关键词命中
function zxwDemoPickReply(messages) {
  var last = '';
  (messages || []).forEach(function (m) { if (m.role === 'user') last = String(m.content || ''); });
  for (var i = 0; i < zxwDemoAiReplies.length; i++) {
    var hit = zxwDemoAiReplies[i].keys.some(function (k) { return last.indexOf(k) !== -1; });
    if (hit) return zxwDemoAiReplies[i].reply;
  }
  return zxwDemoAiDefaultReply;
}

// RAG 检索：按问题关键词命中知识库文档，返回回答 + Top-3 引用来源（文件名·块号/相关度）
function zxwDemoRagQuery(question) {
  var q = String(question || '');
  var doc = null;
  for (var i = 0; i < zxwDemoRagMap.length; i++) {
    var hit = zxwDemoRagMap[i].keys.some(function (k) { return q.indexOf(k) !== -1; });
    if (hit) { doc = zxwDemoKbDocs.filter(function (d) { return d.id === zxwDemoRagMap[i].docId; })[0]; break; }
  }
  if (!doc) doc = zxwDemoKbDocs[0];
  var other = zxwDemoKbDocs.filter(function (d) { return d.id !== doc.id; })[0];
  var sources = [
    { file: doc.name + ' · 块1', snippet: doc.chunks[0].slice(0, 60), score: 0.92 },
    { file: doc.name + ' · 块2', snippet: (doc.chunks[1] || doc.chunks[0]).slice(0, 60), score: 0.85 },
    { file: other.name + ' · 块1', snippet: other.chunks[0].slice(0, 60), score: 0.71 }
  ];
  var answer = '根据知识库检索（演示模式，命中 ' + sources.length + ' 个相关片段）：\n\n' +
    doc.chunks.join('\n') + '\n\n**小提示**：出行前请再核对景点开放时间与预约要求，以上内容来自文档 **' + doc.name + '**。';
  return { answer: answer, sources: sources, offline: true };
}

// 评论结构化分析（演示）：按情感词与维度词打标
function zxwDemoAnalyzeOne(text) {
  var posWords = ['好', '赞', '满意', '推荐', '舒服', '干净', '划算', '超值', '不错', '喜欢', '贴心'];
  var negWords = ['差', '失望', '脏', '贵', '坑', '慢', '吵', '糟糕', '吐槽', '后悔'];
  var aspectMap = [
    { name: '价格', words: ['贵', '便宜', '划算', '性价比', '值', '价'] },
    { name: '卫生', words: ['干净', '脏', '卫生'] },
    { name: '位置', words: ['位置', '地段', '交通', '近', '远', '方便'] },
    { name: '服务', words: ['服务', '态度', '前台', '管家'] },
    { name: '设施', words: ['设施', '泳池', '早餐', '房间', '空调', 'wifi', '无线'] }
  ];
  var cityNames = ['三亚', '杭州', '南京', '成都', '北京', '大理', '西安', '呼伦贝尔', '千岛湖'];
  var sentiment = 'neutral';
  var score = 0.62;
  if (posWords.some(function (w) { return text.indexOf(w) !== -1; })) { sentiment = 'positive'; score = 0.94; }
  else if (negWords.some(function (w) { return text.indexOf(w) !== -1; })) { sentiment = 'negative'; score = 0.91; }
  var aspects = aspectMap.filter(function (a) {
    return a.words.some(function (w) { return text.indexOf(w) !== -1; });
  }).map(function (a) { return a.name; });
  var entities = cityNames.filter(function (c) { return text.indexOf(c) !== -1; })
    .map(function (c) { return { name: c, type: '城市' }; });
  return {
    sentiment: sentiment,
    confidence: (score - 0.05 + Math.random() * 0.05).toFixed(2),
    aspects: aspects,
    entities: entities,
    summary: String(text).slice(0, 24) + (text.length > 24 ? '…' : '') +
      (sentiment === 'positive' ? '，整体评价正面' : sentiment === 'negative' ? '，整体评价偏负面' : '，情绪倾向不明显'),
    need_review: sentiment === 'neutral',
    offline: true
  };
}

// 后台仪表盘统计：由演示数据实时聚合，保证与列表一致
function zxwDemoStatOverview() {
  var cityMap = {}, catMap = {};
  zxwDemoHotels.forEach(function (h) {
    cityMap[h.zxw_city] = (cityMap[h.zxw_city] || 0) + 1;
    var c = catMap[h.zxw_category] || (catMap[h.zxw_category] = { sum: 0, n: 0 });
    c.sum += h.zxw_price; c.n++;
  });
  return {
    counts: {
      hotel: zxwDemoHotels.length, post: zxwDemoPosts.length, user: zxwDemoUsers.length,
      message: zxwDemoMessages.length, kb: zxwDemoKbDocs.length, chatSession: zxwDemoAiSessions.length
    },
    cityDistribution: Object.keys(cityMap).map(function (k) { return { name: k, value: cityMap[k] }; }),
    categoryAvgPrice: Object.keys(catMap).map(function (k) {
      return { name: k, avgPrice: Math.round(catMap[k].sum / catMap[k].n), cnt: catMap[k].n };
    }),
    topLikes: zxwDemoPosts.slice().sort(function (a, b) { return b.zxw_likes - a.zxw_likes; })
      .slice(0, 5).map(function (p) { return { name: p.zxw_title, value: p.zxw_likes }; })
  };
}

// ===== 演示接口路由：method + path + query + body → data（未命中返回 undefined） =====
function zxwDemoRoute(method, path, query, body) {
  var u, id, arr, item;

  // ---- 健康探测 ----
  if (path === '/api/health') return { status: 'ok', demo: true };

  // ---- 用户模块 ----
  if (path === '/api/user/captcha') return { demo: true };
  if (path === '/api/user/login' && method === 'POST') {
    var name = body.username || 'demo';
    return {
      token: 'demo-token-' + Date.now(), id: 1, username: name,
      nickname: name, avatar: 'images/avatar-girl.jpg',
      role: name.toLowerCase() === 'admin' ? 'admin' : 'user'
    };
  }
  if (path === '/api/user/register' && method === 'POST') {
    return { id: zxwDemoNextId(zxwDemoUsers), username: body.username || 'demo' };
  }
  if (path === '/api/user/logout') return null;
  if (path === '/api/user/profile') {
    u = zxwDemoCurrentUser();
    if (u) {
      return {
        zxw_id: u.id || 1, zxw_username: u.username || 'demo',
        zxw_nickname: u.nickname || '演示用户', zxw_avatar: u.avatar || 'images/avatar-girl.jpg',
        zxw_role: u.role || 'user', zxw_created_at: '2026-09-01 10:00:00'
      };
    }
    return zxwDemoProfile;
  }
  if (path === '/api/user/itinerary') {
    u = zxwDemoCurrentUser();
    return { nickname: (u && u.nickname) || '演示用户', messageCount: 3 };
  }

  // ---- 酒店模块 ----
  if (path === '/api/hotel/categories') {
    var cities = [], cats = [];
    zxwDemoHotels.forEach(function (h) {
      if (cities.indexOf(h.zxw_city) === -1) cities.push(h.zxw_city);
      if (cats.indexOf(h.zxw_category) === -1) cats.push(h.zxw_category);
    });
    return { cities: cities, categories: cats };
  }
  if (path === '/api/hotel/list') {
    arr = zxwDemoHotels.filter(function (h) {
      if (query.city && h.zxw_city !== query.city) return false;
      if (query.category && h.zxw_category !== query.category) return false;
      if (query.keyword) {
        var kw = query.keyword;
        return h.zxw_name.indexOf(kw) !== -1 || h.zxw_description.indexOf(kw) !== -1 || h.zxw_city.indexOf(kw) !== -1;
      }
      return true;
    });
    return zxwDemoPage(arr, query);
  }
  if (path === '/api/hotel/detail') {
    id = parseInt(query.id) || 0;
    return zxwDemoHotels.filter(function (h) { return h.zxw_id === id; })[0] || zxwDemoHotels[0];
  }

  // ---- 社区帖子模块 ----
  if (path === '/api/post/list') {
    arr = zxwDemoPosts;
    if (query.keyword) {
      arr = arr.filter(function (p) {
        return p.zxw_title.indexOf(query.keyword) !== -1 || p.zxw_content.indexOf(query.keyword) !== -1;
      });
    }
    return zxwDemoPage(arr, query);
  }
  if (path.indexOf('/api/post/like/') === 0 && method === 'POST') {
    id = parseInt(path.split('/').pop()) || 0;
    item = zxwDemoPosts.filter(function (p) { return p.zxw_id === id; })[0];
    if (item) { item.zxw_likes += 1; return { likes: item.zxw_likes }; }
    return { likes: 1 };
  }
  if (path === '/api/post/create' && method === 'POST') {
    u = zxwDemoCurrentUser();
    var newPost = {
      zxw_id: zxwDemoNextId(zxwDemoPosts), zxw_user_id: (u && u.id) || 1,
      zxw_title: body.title || '（无标题）', zxw_content: body.content || '',
      zxw_nickname: (u && u.nickname) || '演示用户',
      zxw_avatar: (u && u.avatar) || 'images/avatar-girl.jpg',
      zxw_image: body.image || 'images/beach-coast.jpg',
      zxw_likes: 0,
      zxw_created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };
    zxwDemoPosts.unshift(newPost);
    return { id: newPost.zxw_id };
  }

  // ---- 消息模块 ----
  if (path === '/api/message/list') return { list: zxwDemoMessages.slice() };

  // ---- AI 模块 ----
  if (path === '/api/ai/chat' && method === 'POST') {
    return { sessionId: body.sessionId || 1, reply: zxwDemoPickReply(body.messages) };
  }
  if (path === '/api/ai/compress' && method === 'POST') {
    var n = (body.messages || []).length;
    return { summary: '本次会话共 ' + n + ' 条消息，用户主要咨询旅行目的地推荐、行程规划与酒店选择，' +
      '已与助手确认优先级并获取了对应建议（演示摘要）。' };
  }
  if (path === '/api/ai/sessions') return { list: zxwDemoAiSessions.slice() };
  if (path === '/api/ai/messages') {
    id = parseInt(query.sessionId) || 0;
    if (id === 1) {
      return {
        list: [
          { role: 'user', content: '想去三亚带 5 岁孩子玩五天，住哪个湾方便？' },
          { role: 'assistant', content: zxwDemoAiReplies[0].reply }
        ]
      };
    }
    return { list: [] };
  }

  // ---- 知识库（RAG）模块 ----
  if (path === '/api/rag/files' && method === 'GET') {
    return zxwDemoKbDocs.map(function (d) {
      return { id: d.id, name: d.name, createdAt: d.createdAt };
    });
  }
  if (path.indexOf('/api/rag/files/') === 0 && method === 'DELETE') {
    id = parseInt(path.split('/').pop()) || 0;
    zxwDemoKbDocs = zxwDemoKbDocs.filter(function (d) { return d.id !== id; });
    return null;
  }
  if (path === '/api/rag/upload' && method === 'POST') {
    var chunks = Math.max(1, Math.ceil(String(body.content || '').length / 120));
    zxwDemoKbDocs.unshift({
      id: (zxwDemoKbDocs[0] ? zxwDemoKbDocs[0].id : 0) + 1,
      name: body.name || '未命名文档.txt',
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
      chunks: [String(body.content || '').slice(0, 100) + '（演示切分）']
    });
    return { chunks: chunks };
  }
  if (path === '/api/rag/query' && method === 'POST') return zxwDemoRagQuery(body.question);

  // ---- 图像识别模块 ----
  if (path === '/api/vision/recognize' && method === 'POST') {
    var v = zxwDemoVisionResults[zxwDemoVisionIdx % zxwDemoVisionResults.length];
    zxwDemoVisionIdx++;
    return JSON.parse(JSON.stringify(v));
  }

  // ---- 评论结构化模块 ----
  if (path === '/api/harness/analyze' && method === 'POST') {
    return { results: (body.comments || []).map(zxwDemoAnalyzeOne) };
  }

  // ---- 后台管理模块 ----
  if (path === '/api/admin/stat/overview') return zxwDemoStatOverview();
  if (path === '/api/admin/hotel/list') {
    return zxwDemoPage(zxwDemoFilter(zxwDemoHotels, query.keyword, ['zxw_name', 'zxw_city']), query);
  }
  if (path === '/api/admin/post/list') {
    return zxwDemoPage(zxwDemoFilter(zxwDemoPosts, query.keyword, ['zxw_title', 'zxw_nickname']), query);
  }
  if (path === '/api/admin/user/list') {
    return zxwDemoPage(zxwDemoFilter(zxwDemoUsers, query.keyword, ['zxw_username', 'zxw_nickname']), query);
  }
  var mAdmin = path.match(/^\/api\/admin\/(hotel|post|user)(?:\/(\d+))?$/);
  if (mAdmin) {
    var kind = mAdmin[1];
    id = parseInt(mAdmin[2]) || 0;
    if (kind === 'hotel') {
      if (method === 'POST') {
        item = zxwDemoMapHotel(body); item.zxw_id = zxwDemoNextId(zxwDemoHotels);
        zxwDemoHotels.unshift(item); return { id: item.zxw_id };
      }
      arr = zxwDemoHotels;
    }
    if (kind === 'post') {
      if (method === 'POST') {
        u = zxwDemoUsers.filter(function (x) { return x.zxw_id === Number(body.userId); })[0];
        item = {
          zxw_id: zxwDemoNextId(zxwDemoPosts), zxw_user_id: Number(body.userId) || 1,
          zxw_title: body.title || '', zxw_content: body.content || '',
          zxw_nickname: (u && u.zxw_nickname) || '演示用户',
          zxw_avatar: (u && u.zxw_avatar) || 'images/avatar-girl.jpg',
          zxw_image: 'images/beach-coast.jpg', zxw_likes: Number(body.likes) || 0,
          zxw_created_at: new Date().toISOString().slice(0, 10) + ' 12:00:00'
        };
        zxwDemoPosts.unshift(item); return { id: item.zxw_id };
      }
      arr = zxwDemoPosts;
    }
    if (kind === 'user') {
      if (method === 'POST') {
        item = {
          zxw_id: zxwDemoNextId(zxwDemoUsers), zxw_username: body.username || '',
          zxw_nickname: body.nickname || body.username || '', zxw_role: body.role || 'user',
          zxw_avatar: 'images/avatar-girl.jpg',
          zxw_created_at: new Date().toISOString().slice(0, 10) + ' 12:00:00'
        };
        zxwDemoUsers.push(item); return { id: item.zxw_id };
      }
      arr = zxwDemoUsers;
    }
    if (method === 'PUT') {
      item = arr.filter(function (x) { return x.zxw_id === id; })[0];
      if (item && kind === 'hotel') Object.assign(item, zxwDemoMapHotel(body));
      if (item && kind === 'post') {
        item.zxw_title = body.title || item.zxw_title;
        item.zxw_content = body.content || item.zxw_content;
        item.zxw_user_id = Number(body.userId) || item.zxw_user_id;
        item.zxw_likes = Number(body.likes) || 0;
      }
      if (item && kind === 'user') {
        item.zxw_username = body.username || item.zxw_username;
        item.zxw_nickname = body.nickname || item.zxw_nickname;
        if (body.role) item.zxw_role = body.role;
      }
      return item ? { id: id } : null;
    }
    if (method === 'DELETE') {
      if (kind === 'hotel') zxwDemoHotels = zxwDemoHotels.filter(function (x) { return x.zxw_id !== id; });
      if (kind === 'post') zxwDemoPosts = zxwDemoPosts.filter(function (x) { return x.zxw_id !== id; });
      if (kind === 'user') zxwDemoUsers = zxwDemoUsers.filter(function (x) { return x.zxw_id !== id; });
      return null;
    }
  }

  // ---- 数据库连接测试 ----
  if (path === '/api/database/connect' && method === 'POST') {
    return { zxwVersion: '8.0.45', zxwTables: zxwDemoDbTables.map(function (t) {
      return { name: t.name, desc: t.desc, rows: t.rows };
    }) };
  }

  // 未命中映射：返回 undefined，由公共封装维持原有失败流程
  return undefined;
}

// ===== 对外暴露：构造演示响应（命中映射时返回 {code:0,msg:'演示数据',data:...}） =====
function zxwDemoResponse(url, options) {
  var parsed = zxwDemoParseUrl(url);
  var body = {};
  try { body = (options && options.body) ? JSON.parse(options.body) : {}; }
  catch (e) { body = {}; }
  var method = String((options && options.method) || 'GET').toUpperCase();
  var data = zxwDemoRoute(method, parsed.path, parsed.query, body);
  if (data === undefined) return null;
  return { code: 0, msg: '演示数据', data: data };
}

var zxwDemoVisionIdx = 0;

var zxwDemoApi = {
  isOffline: function () { return zxwDemoOffline; },
  goOffline: function () { zxwDemoOffline = true; },
  response: zxwDemoResponse
};

// ===== 启动即探测后端可用性 =====
// 探测失败（GitHub Pages 静态托管 / 后端未启动）→ 进入演示模式；
// 探测成功（file:// 打开且 8320 后端在跑）→ 继续走真实接口。
if (localStorage.getItem('zxw_demo_mode') === '1') {
  zxwDemoOffline = true;
  console.log('已通过 localStorage.zxw_demo_mode=1 强制开启演示模式');
} else {
  (function () {
    var base = (location.protocol === 'file:') ? 'http://localhost:8320' : '';
    fetch(base + '/api/health?t=' + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && typeof res.code === 'number') {
          console.log('后端接口可用，本次使用真实接口：', res);
        } else {
          zxwDemoOffline = true;
          console.log('接口响应异常，进入演示模式（使用内置演示数据渲染）');
        }
      })
      .catch(function () {
        zxwDemoOffline = true;
        console.log('未检测到后端服务，进入演示模式（页面改用内置演示数据渲染）');
      });
  })();
}
