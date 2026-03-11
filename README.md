# 魔法学院项目脚本使用说明

只记住两条主命令就够了：

1. 第一次部署：`install`
2. 后续更新：`deploy`

项目架构：
- `app`（后端+前端）和 `mongo`（数据库）都在 Docker 中运行。
- 只要你按下面脚本流程操作，数据库不会被误删。

## 1. 第一次使用（安装+初始化）

在项目根目录执行：

```bash
bash scripts/install.sh
```

Windows Git Bash 也可以：

```bash
sh scripts/install.sh
```

`install.sh` 会做这些事：
- 交互式问答生成 `.env`
- Ubuntu 下可选安装 Docker/Compose
- 自动部署 `app + mongo`
- 服务器模式下可选配置域名/Nginx/HTTPS

## 2. 后续每次更新代码（重新部署）

代码改完后执行：

```bash
bash scripts/deploy.sh
```

`deploy.sh` 会做这些事：
- 构建最新镜像
- 重启 `app + mongo` 容器
- 做健康检查

## 3. 数据库安全（重点）

正常使用 `install.sh` 和 `deploy.sh`，Mongo 数据不会丢。

不要执行下面命令（会删除数据库卷）：

```bash
docker compose down -v
```

简化理解：
- `install/deploy`：安全，不删数据
- `down -v`：危险，会清空数据库

## 4. 最短操作流程

第一次：

```bash
bash scripts/install.sh
```

以后每次更新：

```bash
bash scripts/deploy.sh
```
