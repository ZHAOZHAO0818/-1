# 魔法学院网站项目说明

本项目是一个前后端一体的校园论坛/学院展示站点：
- 前端：静态页面（位于 `frontend/`）
- 后端：Node.js + Express + MongoDB API（位于 `backend/`）

后端会同时托管前端静态资源，启动后可直接访问页面。

## 项目结构

```text
magic_academy_website1/
├─ frontend/                  # 页面、样式、脚本、图片资源
│  ├─ pages/
│  └─ assets/
├─ backend/                   # 后端服务
│  ├─ config/
│  ├─ controllers/
│  ├─ routes/
│  ├─ .env.example
│  └─ server.js
└─ README.md
```

## 环境要求

- Node.js 18+
- MongoDB（本地或云数据库）

## 启动步骤

### 1. 配置环境变量

在 `backend/` 下创建 `.env`（可由示例复制）：

```powershell
Copy-Item backend/.env.example backend/.env
```

最少需要确认这几个配置：

- `PORT`（默认 `5000`）
- `MONGODB_URI`（例如 `mongodb://localhost:27017/magic_academy`）
- `JWT_SECRET`（请改成自己的随机字符串）

### 2. 启动 MongoDB 数据库

如果你是本地 MongoDB，常见方式如下（按你的安装方式选其一）：

```powershell
# 方式 A：如果 MongoDB 已注册为 Windows 服务
net start MongoDB

# 方式 B：手动启动 mongod（示例路径，按实际安装位置调整）
"C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "C:\data\db"
```

如果你使用的是云数据库（MongoDB Atlas 等），确保 `MONGODB_URI` 可连接即可，不需要本地启动 mongod。

### 3. 安装依赖

```powershell
cd backend
npm install
```

### 4. 启动后端服务

```powershell
npm start
```

启动成功后会监听：

- `http://localhost:5000`

## 如何访问项目

启动后可直接在浏览器打开：

- 首页：`http://localhost:5000/`
- 教师页：`http://localhost:5000/teachers.html`
- 论坛页：`http://localhost:5000/forum.html`
- 个人页：`http://localhost:5000/user_profile.html`
- 健康检查：`http://localhost:5000/health`

## 常见问题

1. 启动时报数据库连接失败  
检查 `backend/.env` 的 `MONGODB_URI`，并确认 MongoDB 已运行。

2. 端口被占用  
修改 `backend/.env` 中 `PORT` 后重启服务。

3. 前端调用接口失败  
确认后端已启动，并检查 `CORS_ORIGIN` 配置是否符合当前访问来源。
