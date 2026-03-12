# Vercel 部署指南

## 部署步骤

### 1. 准备工作

1. **创建 MongoDB Atlas 数据库**
   - 访问 [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 并注册账户
   - 创建一个新的数据库集群
   - 获取数据库连接字符串（MONGODB_URI）

2. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

3. **登录 Vercel**
   ```bash
   vercel login
   ```

### 2. 部署项目

1. **进入项目目录**
   ```bash
   cd magic_academy_website1
   ```

2. **部署到 Vercel**
   ```bash
   vercel
   ```

3. **配置环境变量**
   - 在 Vercel 控制面板中，进入项目设置
   - 添加以下环境变量：
     - `MONGODB_URI`: 你的 MongoDB 连接字符串
     - `JWT_SECRET`: 一个安全的随机字符串（用于生成 JWT 令牌）
     - `NODE_ENV`: `production`
     - `PORT`: `3000`

4. **重新部署**
   ```bash
   vercel --prod
   ```

## 常见问题解决

### 404 错误

如果部署后出现 404 错误，请检查以下几点：

1. **vercel.json 配置**
   - 确保 vercel.json 文件存在且配置正确
   - 检查路由规则是否正确指向 backend/server.js

2. **环境变量**
   - 确保所有必要的环境变量已正确设置
   - 特别是 MONGODB_URI，确保数据库连接正常

3. **静态文件服务**
   - 确保 backend/server.js 中的静态文件服务配置正确
   - 检查 FRONTEND_DIR 路径是否正确

4. **构建日志**
   - 查看 Vercel 部署日志，检查是否有构建错误
   - 确保所有依赖已正确安装

### 数据库连接问题

- 确保 MongoDB Atlas 允许来自 Vercel IP 的连接
- 在 MongoDB Atlas 控制台中，将 IP 白名单设置为 0.0.0.0/0（允许所有 IP 连接）

### 安全注意事项

- 不要在代码中硬编码环境变量
- 使用 Vercel 的环境变量管理功能
- 定期更新 JWT_SECRET
- 确保数据库密码安全

## 访问地址

部署完成后，你可以通过 Vercel 提供的 URL 访问你的项目，例如：
`https://your-project-name.vercel.app`

## 本地开发

在本地开发时，你可以使用以下命令启动服务器：

```bash
cd backend
npm install
npm run dev
```

然后在浏览器中访问 `http://localhost:5000`