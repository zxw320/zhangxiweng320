# 接口记录（追加写入，禁止覆盖）

## 接口路径：/api/health | HTTP 方法：GET | 修改时间：2026-12-09

- 请求参数：无
- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "服务与数据库连接正常", "data": { "status": "ok" } }
```

- 响应格式（失败示例）：

```json
{ "code": 1, "msg": "数据库连接失败：...", "data": { "status": "error" } }
```

## 接口路径：/api/database/connect | HTTP 方法：POST | 修改时间：2026-12-09

- 请求参数（JSON 请求体，Content-Type: application/json）：

```json
{ "zxwUsername": "root", "zxwPassword": "Zxw12453" }
```

- 响应格式（成功示例）：

```json
{ "code": 0, "msg": "数据库连接成功", "data": { "zxwVersion": "8.0.45" } }
```

- 响应格式（失败示例，用户名或密码错误）：

```json
{ "code": 1, "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)", "data": null }
```

- 响应格式（失败示例，参数缺失）：

```json
{ "code": 1, "msg": "请输入用户名和密码", "data": null }
```

---

## 修改：用户接口新增演示模式（DEMO_MODE=1），修改时间 2026-12-10

- 接口路径：/api/user/captcha | HTTP 方法：GET | 请求参数：无
- 响应格式：演示模式返回 `{ "code": 0, "msg": "ok", "data": { "demo": true } }`，前端据此隐藏验证码输入框；非演示模式仍返回 captchaId 与 svg
- 接口路径：/api/user/login | HTTP 方法：POST | 请求参数（JSON 示例）：`{ "username": "xiaoming", "password": "任意" }`
- 响应格式（演示模式）：`{ "code": 0, "msg": "登录成功", "data": { "token": "...", "id": 9, "username": "xiaoming", "nickname": "xiaoming", "avatar": "/images/avatar-girl.jpg", "role": "user" } }`；用户不存在自动建号；非演示模式仍校验验证码与密码
- 接口路径：/api/user/register | HTTP 方法：POST | 请求参数（JSON 示例）：`{ "username": "a", "password": "1", "nickname": "" }`
- 响应格式（演示模式）：`{ "code": 0, "msg": "注册成功，请登录", "data": { "id": 10, "username": "a" } }`；重复用户名返回 `{ "code": 0, "msg": "该用户名已存在，可直接登录", "data": { "username": "xiaoming" } }`；非演示模式仍校验用户名格式、密码长度与验证码
