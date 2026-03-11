# 魔法学院项目部署手册（从零开始，小白可直接照做）

本文目标：你拿到一台全新的 Ubuntu 服务器后，按本文一步步执行，完成项目上线。

项目包含：
- `app`：Node.js 后端 + 前端静态资源
- `mongo`：MongoDB 数据库
- 两者都跑在 Docker 里

## 0. 你需要准备什么

- 一台 Ubuntu 服务器（建议 22.04/24.04）
- 服务器可以访问互联网（拉镜像、装软件）
- 你有 SSH 登录权限（`ubuntu` 或 `root`）
- 仓库代码（`git clone`）

## 1. 登录服务器

```bash
ssh ubuntu@<你的服务器公网IP>
```

如果你是 root 用户，后文里的 `sudo` 可省略。

## 2. 安装 Docker 与 Compose

### 2.1 安装

```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-plugin git curl
```

### 2.2 启动 Docker 服务

```bash
sudo systemctl enable --now docker
sudo systemctl status docker --no-pager
```

看到 `active (running)` 就正常。

### 2.3 给当前用户 docker 权限（避免每次都 sudo）

```bash
sudo usermod -aG docker $USER
newgrp docker
```

### 2.4 验证安装

```bash
docker --version
docker compose version
docker info
```

如果 `docker compose` 报错，但 `docker-compose` 可用，后文命令把 `docker compose` 改成 `docker-compose` 即可。

## 3. 拉代码

```bash
git clone <你的仓库地址>
cd magic_academy_website1
```

## 4. 准备配置文件（根目录）

本项目所有 env 文件统一在项目根目录。

### 4.1 复制服务器配置模板

```bash
cp .env.ecs.example .env
```

### 4.2 编辑关键项

```bash
nano .env
```

至少改这四项：
- `JWT_SECRET`：改成长随机字符串
- `ADMIN_PASSWORD`：管理员密码
- `CORS_ORIGIN`：改成你的域名（例如 `https://forum.example.com`）
- `APP_PORT`：宿主机访问端口（macOS 建议用 `5080`，避免系统占用 `5000`）

镜像源相关（已默认给国内可访问地址）：
- `BASE_NODE_IMAGE`：构建 app 镜像时使用的 Node 基础镜像
- `MONGO_IMAGE`：MongoDB 镜像

如果你网络可直接访问 Docker Hub，可改回：
- `BASE_NODE_IMAGE=node:20-alpine`
- `MONGO_IMAGE=mongo:7.0`

说明：
- 你不用手工装 MongoDB，compose 会自动起 `mongo` 容器。
- `app` 容器内部固定连 `mongo:27017`。

## 5. 一键部署

```bash
bash scripts/deploy.sh
```

脚本会自动做：
1. 检查 Docker/Compose
2. 拉取基础镜像
3. 构建应用镜像
4. 启动 `app + mongo`
5. 等 Mongo 健康
6. 检查 `http://127.0.0.1:<APP_PORT>/health`

## 6. 验证是否部署成功

```bash
docker compose ps
curl -i http://127.0.0.1:<APP_PORT>/health
```

正常会返回 `200` 和类似 `{"status":"ok"}`。

## 7. 常用运维命令

### 查看日志

```bash
docker compose logs -f app
docker compose logs -f mongo
```

### 重启

```bash
docker compose restart app
docker compose restart mongo
```

### 停止并删除容器（不会删 Mongo 数据卷）

```bash
docker compose down
```

### 完全重置（会清空数据库数据，慎用）

```bash
docker compose down -v
```

## 8. 可选：配置域名与 HTTPS

如果你有域名，先确保域名已解析到服务器 IP，然后执行：

```bash
sudo bash scripts/setup-nginx-https.sh --domain your-domain.com --email you@example.com
```

无域名只开 HTTP：

```bash
sudo bash scripts/setup-nginx-https.sh --no-domain
```

## 9. 常见问题排查（按报错看）

### 9.1 `docker: command not found`

Docker 没装好，回到第 2 步重新安装。

### 9.2 `docker compose ... unknown shorthand flag: 'd'`

说明 compose 插件不可用。先查：

```bash
docker compose version
docker-compose --version
```

如果 `docker-compose` 可用，就把命令改成：

```bash
docker-compose up -d
```

### 9.3 `failed to connect ... /var/run/docker.sock`

Docker daemon 没启动：

```bash
sudo systemctl start docker
sudo systemctl status docker --no-pager
```

### 9.4 macOS 访问 `5000` 返回 AirTunes / ControlCenter（不是你的项目）

这是系统服务占用了 `5000` 端口。检查：

```bash
lsof -nP -iTCP:5000 -sTCP:LISTEN
```

解决：
1. 把 `.env` 的 `APP_PORT` 改成 `5080`（或其他空闲端口）
2. 重新启动容器

```bash
docker-compose up -d --remove-orphans
curl -i http://127.0.0.1:5080/health
```

### 9.5 `MongoDB health check failed`

```bash
docker compose logs --tail=200 mongo
docker compose ps
```

常见原因：磁盘满、镜像下载失败、服务器内存不足。

### 9.6 App 启动失败/健康检查不通过

```bash
docker compose logs --tail=200 app
cat .env
```

重点检查：
- `.env` 是否存在
- `JWT_SECRET` 是否为空
- `CORS_ORIGIN` 格式是否写错

### 9.7 拉取镜像报 EOF / token / unauthorized（你刚遇到的错误）

先确认当前镜像源配置：

```bash
grep -E '^(BASE_NODE_IMAGE|MONGO_IMAGE)=' .env
```

建议使用 `.env` 里默认的国内镜像源，然后重试：

```bash
docker compose pull
docker compose up -d mongo
```

如果仍失败，可手动预拉取并打标签：

```bash
docker pull docker.m.daocloud.io/library/mongo:7.0
docker tag docker.m.daocloud.io/library/mongo:7.0 mongo:7.0
```

再执行：

```bash
docker compose up -d mongo
```

## 10. 本地开发（Node 本地 + Mongo 在 Docker）

### 10.1 准备本地 env

```bash
cp .env.example .env
```

### 10.2 仅启动 Mongo

```bash
docker compose up -d mongo
```

### 10.3 本地启动后端

```bash
cd backend
npm install
npm start
```

访问：
- `http://localhost:<APP_PORT>/`
- `http://localhost:<APP_PORT>/health`

## 11. 升级发布（已有服务器）

```bash
cd magic_academy_website1
git pull
bash scripts/deploy.sh
```

## 12. 你现在最短路径（新服务器）

```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-plugin git curl
sudo systemctl enable --now docker

git clone <你的仓库地址>
cd magic_academy_website1
cp .env.ecs.example .env
bash scripts/deploy.sh
```
