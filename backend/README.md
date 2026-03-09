# 魔法学院后端服务说明

这是一个基于 Node.js + Express + MongoDB 的后端服务，主要提供注册、登录、发帖和评论接口。

## 1）运行前准备

- Node.js 18 或更高版本
- MongoDB（本地或云端都可以）

## 2）环境变量配置

在 `backend` 目录下创建 `.env` 文件（仓库中已提供示例）：

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/magic_academy
CORS_ORIGIN=*
JWT_SECRET=please_change_this_secret
JWT_EXPIRES_IN=7d
REQUIRE_HTTPS=false
```

字段说明：

- `NODE_ENV`：运行环境（`development` / `production`）
- `PORT`：后端监听端口
- `MONGODB_URI`：MongoDB 连接字符串
- `CORS_ORIGIN`：允许跨域访问的前端来源
    - `*` 表示允许所有来源
    - 也可以写具体域名，多个用英文逗号分隔
- `JWT_SECRET`：JWT 签名密钥（生产环境必须改成强随机值）
- `JWT_EXPIRES_IN`：Token 过期时间（例如 `7d`、`12h`）
- `REQUIRE_HTTPS`：是否强制 HTTPS（生产建议 `true`）

## 3）安装与启动

在项目根目录执行：

```bash
cd backend
npm install
npm start
```

启动后默认地址：

- `http://localhost:5000`
- 健康检查接口：`GET /health`

## 4）接口总览（鉴权 + 论坛）

基础前缀：`http://localhost:5000/api`

### 鉴权接口

- `POST /api/register`（注册）
    - body 示例：`{ "username": "alice", "email": "a@b.com", "password": "123456" }`
- `POST /api/login`（登录）
    - body 示例：`{ "username": "alice", "password": "123456" }`
    - 成功返回 `token`（Bearer Token）
- `GET /api/me`（获取当前登录用户）
    - Header：`Authorization: Bearer <token>`

### 帖子接口

- `GET /api/posts`：获取帖子列表
- `POST /api/posts`：创建帖子
    - body 示例：`{ "title": "...", "content": "...", "author": "...", "category": "general" }`
- `GET /api/posts/:postId`：获取单个帖子详情
- `POST /api/posts/:postId/comment`：新增评论
    - body 示例：`{ "author": "...", "content": "..." }`

## 5）登录态与鉴权说明（JWT）

1. 前端调用 `/api/login` 成功后，保存返回的 `token`。
2. 后续需要身份的接口（例如 `/api/me`）都带上：
   `Authorization: Bearer <token>`。
3. 当 token 过期或无效时，后端返回 401。

## 6）传输安全说明（HTTPS）

- 密码在传输层应依赖 HTTPS 保护，而不是前端“先哈希再传”。
- 原因：前端哈希并不能替代 HTTPS，仍可被重放攻击。
- 本项目支持通过 `REQUIRE_HTTPS=true` 在服务端强制 HTTPS（生产建议开启）。

## 7）已接入的安全能力

- `helmet`：基础安全响应头
- `cors`：跨域控制（可通过 `CORS_ORIGIN` 配置）
- `express-rate-limit`：接口限流
    - 全局 API 限流
    - `/api/register` 和 `/api/login` 更严格限流
- 统一异常处理中间件（统一返回错误结构）

## 8）常见问题排查

1. MongoDB 连接失败

- 检查 `MONGODB_URI` 是否正确
- 确认 MongoDB 服务是否已启动

2. 前端调用 API 报跨域错误

- 把 `CORS_ORIGIN` 设置为前端域名
- 多域名可用逗号分隔

3. 端口被占用

- 修改 `.env` 中的 `PORT`

4. `JWT_SECRET` 未配置

- 生产环境必须设置高强度随机密钥，否则有安全风险
