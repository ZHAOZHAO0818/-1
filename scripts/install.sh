#!/usr/bin/env sh
set -eu

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

ENV_FILE="$ROOT_DIR/.env"
ENV_EXAMPLE="$ROOT_DIR/.env.example"
ENV_ECS_EXAMPLE="$ROOT_DIR/.env.ecs.example"

OS_TYPE="unknown"
DISTRO="unknown"
ENV_MODE=""

NODE_ENV_DEFAULT="development"
PORT_DEFAULT="5000"
APP_PORT_DEFAULT="5080"
BASE_NODE_IMAGE_DEFAULT="docker.m.daocloud.io/library/node:20-alpine"
MONGO_IMAGE_DEFAULT="docker.m.daocloud.io/library/mongo:7.0"
MONGODB_URI_DEFAULT="mongodb://127.0.0.1:27017/magic_academy"
CORS_ORIGIN_DEFAULT="*"
JWT_EXPIRES_IN_DEFAULT="7d"
REQUIRE_HTTPS_DEFAULT="false"
ADMIN_USERNAME_DEFAULT="admin"
ADMIN_PASSWORD_DEFAULT="Admin_Change_Me_12345"
ADMIN_EMAIL_DEFAULT="admin@example.com"

print_line() {
  printf '%s\n' "------------------------------------------------------------"
}

step() {
  printf '\n[%s] %s\n' "$1" "$2"
}

warn() {
  printf '警告：%s\n' "$1" >&2
}

info() {
  printf '%s\n' "$1"
}

trim_input() {
  # 去掉前后空白字符，兼容用户输入 " 2 " 这种情况
  printf '%s' "$1" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//'
}

prompt_default() {
  question="$1"
  default_value="$2"
  # 提示信息输出到 stderr，避免被命令替换吞掉导致“看起来卡住”
  printf "%s [默认: %s]: " "$question" "$default_value" >&2
  read -r input_value || true
  input_value="$(trim_input "${input_value:-}")"
  if [ -z "${input_value}" ]; then
    printf '%s' "$default_value"
  else
    printf '%s' "$input_value"
  fi
}

prompt_yes_no() {
  question="$1"
  default_answer="$2"
  default_show="y/N"
  if [ "$default_answer" = "y" ]; then
    default_show="Y/n"
  fi
  printf "%s (%s): " "$question" "$default_show"
  read -r yn || true
  yn="$(trim_input "${yn:-}")"
  yn="$(printf '%s' "${yn}" | tr '[:upper:]' '[:lower:]')"
  if [ -z "$yn" ]; then
    yn="$default_answer"
  fi
  if [ "$yn" = "y" ] || [ "$yn" = "yes" ]; then
    return 0
  fi
  return 1
}

detect_os() {
  uname_s="$(uname -s 2>/dev/null | tr '[:upper:]' '[:lower:]' || true)"
  case "$uname_s" in
    linux*) OS_TYPE="linux" ;;
    darwin*) OS_TYPE="macos" ;;
    msys*|mingw*|cygwin*) OS_TYPE="windows" ;;
    *) OS_TYPE="unknown" ;;
  esac

  if [ "$OS_TYPE" = "linux" ] && [ -f /etc/os-release ]; then
    DISTRO="$(awk -F= '/^ID=/{gsub(/"/,"",$2); print $2}' /etc/os-release | tr '[:upper:]' '[:lower:]')"
  fi
}

prompt_choice_number() {
  question="$1"
  default_choice="$2"
  printf "%s [默认: %s]: " "$question" "$default_choice" >&2
  read -r choice || true
  choice="$(trim_input "${choice:-}")"
  if [ -z "$choice" ]; then
    choice="$default_choice"
  fi
  printf '%s' "$choice"
}

choose_node_env() {
  printf '%s\n' "NODE_ENV 请选择：" >&2
  printf '%s\n' "1) development（开发环境）" >&2
  printf '%s\n' "2) production（生产环境）" >&2
  default_choice="2"
  if [ "$NODE_ENV_DEFAULT" = "development" ]; then
    default_choice="1"
  fi
  choice="$(prompt_choice_number "请输入序号" "$default_choice")"
  case "$choice" in
    1) printf '%s' "development" ;;
    2) printf '%s' "production" ;;
    *)
      warn "NODE_ENV 选择无效，已使用默认值：$NODE_ENV_DEFAULT"
      printf '%s' "$NODE_ENV_DEFAULT"
      ;;
  esac
}

choose_jwt_exp() {
  printf '%s\n' "JWT_EXPIRES_IN 请选择：" >&2
  printf '%s\n' "1) 7d（7天）" >&2
  printf '%s\n' "2) 24h（24小时）" >&2
  printf '%s\n' "3) 30m（30分钟）" >&2
  printf '%s\n' "4) 自定义输入" >&2
  choice="$(prompt_choice_number "请输入序号" "1")"
  case "$choice" in
    1) printf '%s' "7d" ;;
    2) printf '%s' "24h" ;;
    3) printf '%s' "30m" ;;
    4)
      custom="$(prompt_default "请输入自定义 JWT_EXPIRES_IN（例如 12h）" "$JWT_EXPIRES_IN_DEFAULT")"
      printf '%s' "$custom"
      ;;
    *)
      warn "JWT_EXPIRES_IN 选择无效，已使用默认值：$JWT_EXPIRES_IN_DEFAULT"
      printf '%s' "$JWT_EXPIRES_IN_DEFAULT"
      ;;
  esac
}

choose_require_https() {
  printf '%s\n' "REQUIRE_HTTPS 请选择：" >&2
  printf '%s\n' "1) true（强制 HTTPS）" >&2
  printf '%s\n' "2) false（不强制 HTTPS）" >&2
  default_choice="2"
  if [ "$REQUIRE_HTTPS_DEFAULT" = "true" ]; then
    default_choice="1"
  fi
  choice="$(prompt_choice_number "请输入序号" "$default_choice")"
  case "$choice" in
    1) printf '%s' "true" ;;
    2) printf '%s' "false" ;;
    *)
      warn "REQUIRE_HTTPS 选择无效，已使用默认值：$REQUIRE_HTTPS_DEFAULT"
      printf '%s' "$REQUIRE_HTTPS_DEFAULT"
      ;;
  esac
}

choose_app_port() {
  printf '%s\n' "APP_PORT 请选择：" >&2
  printf '%s\n' "1) 5080（本地推荐，避免 5000 被系统占用）" >&2
  printf '%s\n' "2) 5000（常见默认端口）" >&2
  printf '%s\n' "3) 自定义输入" >&2
  default_choice="1"
  if [ "$APP_PORT_DEFAULT" = "5000" ]; then
    default_choice="2"
  fi
  choice="$(prompt_choice_number "请输入序号" "$default_choice")"
  case "$choice" in
    1) printf '%s' "5080" ;;
    2) printf '%s' "5000" ;;
    5080) printf '%s' "5080" ;;
    5000) printf '%s' "5000" ;;
    3)
      custom="$(prompt_default "请输入自定义 APP_PORT（例如 8080）" "$APP_PORT_DEFAULT")"
      printf '%s' "$custom"
      ;;
    *)
      warn "APP_PORT 选择无效，已使用默认值：$APP_PORT_DEFAULT"
      printf '%s' "$APP_PORT_DEFAULT"
      ;;
  esac
}

choose_base_node_image() {
  printf '%s\n' "BASE_NODE_IMAGE 请选择：" >&2
  printf '%s\n' "1) 国内镜像（docker.m.daocloud.io/library/node:20-alpine）" >&2
  printf '%s\n' "2) 官方镜像（node:20-alpine）" >&2
  printf '%s\n' "3) 自定义输入" >&2
  choice="$(prompt_choice_number "请输入序号" "1")"
  case "$choice" in
    1) printf '%s' "docker.m.daocloud.io/library/node:20-alpine" ;;
    2) printf '%s' "node:20-alpine" ;;
    3)
      custom="$(prompt_default "请输入自定义 BASE_NODE_IMAGE" "$BASE_NODE_IMAGE_DEFAULT")"
      printf '%s' "$custom"
      ;;
    *)
      warn "BASE_NODE_IMAGE 选择无效，已使用默认值：$BASE_NODE_IMAGE_DEFAULT"
      printf '%s' "$BASE_NODE_IMAGE_DEFAULT"
      ;;
  esac
}

choose_mongo_image() {
  printf '%s\n' "MONGO_IMAGE 请选择：" >&2
  printf '%s\n' "1) 国内镜像（docker.m.daocloud.io/library/mongo:7.0）" >&2
  printf '%s\n' "2) 官方镜像（mongo:7.0）" >&2
  printf '%s\n' "3) 自定义输入" >&2
  choice="$(prompt_choice_number "请输入序号" "1")"
  case "$choice" in
    1) printf '%s' "docker.m.daocloud.io/library/mongo:7.0" ;;
    2) printf '%s' "mongo:7.0" ;;
    3)
      custom="$(prompt_default "请输入自定义 MONGO_IMAGE" "$MONGO_IMAGE_DEFAULT")"
      printf '%s' "$custom"
      ;;
    *)
      warn "MONGO_IMAGE 选择无效，已使用默认值：$MONGO_IMAGE_DEFAULT"
      printf '%s' "$MONGO_IMAGE_DEFAULT"
      ;;
  esac
}

choose_cors_origin() {
  printf '%s\n' "CORS_ORIGIN 请选择：" >&2
  printf '%s\n' "1) *（测试方便，生产不建议）" >&2
  printf '%s\n' "2) 单个域名（例如 https://forum.example.com）" >&2
  printf '%s\n' "3) 多个域名（英文逗号分隔）" >&2
  choice="$(prompt_choice_number "请输入序号" "1")"
  case "$choice" in
    1) printf '%s' "*" ;;
    2)
      custom="$(prompt_default "请输入单个域名" "$CORS_ORIGIN_DEFAULT")"
      printf '%s' "$custom"
      ;;
    3)
      custom="$(prompt_default "请输入多个域名（逗号分隔）" "$CORS_ORIGIN_DEFAULT")"
      printf '%s' "$custom"
      ;;
    *)
      warn "CORS_ORIGIN 选择无效，已使用默认值：$CORS_ORIGIN_DEFAULT"
      printf '%s' "$CORS_ORIGIN_DEFAULT"
      ;;
  esac
}

choose_env_mode() {
  step "1/8" "请选择部署环境"
  info "1) 本地开发（Node 本地运行，Mongo 在 Docker）"
  info "2) 本地模拟线上（app + Mongo 都在 Docker，参数接近生产）"
  info "3) Ubuntu 服务器上线（app + Mongo 都在 Docker）"
  printf "请输入序号 [默认: 2]: "
  read -r env_choice || true
  env_choice="$(trim_input "${env_choice:-2}")"
  [ -z "$env_choice" ] && env_choice="2"

  case "$env_choice" in
    1)
      ENV_MODE="local_dev"
      NODE_ENV_DEFAULT="development"
      APP_PORT_DEFAULT="5080"
      REQUIRE_HTTPS_DEFAULT="false"
      CORS_ORIGIN_DEFAULT="*"
      ;;
    2)
      ENV_MODE="local_prod_like"
      NODE_ENV_DEFAULT="production"
      APP_PORT_DEFAULT="5080"
      REQUIRE_HTTPS_DEFAULT="false"
      CORS_ORIGIN_DEFAULT="*"
      ;;
    3)
      ENV_MODE="server_prod"
      NODE_ENV_DEFAULT="production"
      APP_PORT_DEFAULT="5000"
      REQUIRE_HTTPS_DEFAULT="true"
      CORS_ORIGIN_DEFAULT="*"
      ;;
    *)
      warn "输入无效，已使用默认环境：本地模拟线上。"
      ENV_MODE="local_prod_like"
      NODE_ENV_DEFAULT="production"
      APP_PORT_DEFAULT="5080"
      REQUIRE_HTTPS_DEFAULT="false"
      CORS_ORIGIN_DEFAULT="*"
      ;;
  esac
}

install_docker_if_needed() {
  step "2/8" "检查 Docker 运行环境"

  if command -v docker >/dev/null 2>&1; then
    info "已检测到 Docker 命令。"
    return 0
  fi

  if [ "$OS_TYPE" = "linux" ] && [ "$DISTRO" = "ubuntu" ]; then
    warn "当前系统未检测到 Docker。"
    if prompt_yes_no "是否自动安装 Docker 与 Docker Compose（仅 Ubuntu）？" "y"; then
      if ! command -v sudo >/dev/null 2>&1; then
        info "未检测到 sudo，将尝试直接执行 apt 命令。"
        apt-get update
        apt-get install -y docker.io docker-compose-plugin curl git
        systemctl enable --now docker || true
      else
        sudo apt-get update
        sudo apt-get install -y docker.io docker-compose-plugin curl git
        sudo systemctl enable --now docker || true
      fi
      info "Docker 安装步骤已完成。"
    else
      warn "你选择了跳过自动安装。后续若部署失败，请先手工安装 Docker。"
    fi
  elif [ "$OS_TYPE" = "windows" ]; then
    warn "Windows 环境无法在本脚本内自动安装 Docker。"
    info "请先安装 Docker Desktop 或 Rancher Desktop，再重新执行本脚本。"
  elif [ "$OS_TYPE" = "macos" ]; then
    warn "macOS 环境无法在本脚本内自动安装 Docker。"
    info "请先安装 Docker Desktop 或 Colima，再重新执行本脚本。"
  else
    warn "当前系统类型未识别，无法自动安装 Docker。请先手工安装后再继续。"
  fi
}

ensure_docker_running() {
  if ! command -v docker >/dev/null 2>&1; then
    warn "未找到 Docker 命令，后续只能生成 .env，无法自动部署。"
    return 1
  fi

  if docker info >/dev/null 2>&1; then
    return 0
  fi

  if [ "$OS_TYPE" = "linux" ] && [ "$DISTRO" = "ubuntu" ]; then
    warn "Docker daemon 未运行。"
    if prompt_yes_no "是否尝试自动启动 Docker 服务？" "y"; then
      if command -v sudo >/dev/null 2>&1; then
        sudo systemctl enable --now docker || true
      else
        systemctl enable --now docker || true
      fi
      sleep 1
      if docker info >/dev/null 2>&1; then
        info "Docker 服务已启动。"
        return 0
      fi
    fi
    warn "Docker 仍不可用，请检查权限或服务状态。"
    return 1
  fi

  warn "Docker daemon 未运行，请先启动 Docker Desktop / Colima / Rancher Desktop。"
  return 1
}

generate_jwt_secret() {
  if command -v openssl >/dev/null 2>&1; then
    candidate="$(openssl rand -base64 48 | tr -dc 'A-Za-z0-9' | cut -c1-32)"
    if [ -n "$candidate" ]; then
      printf '%s' "$candidate"
      return 0
    fi
  fi
  if [ -r /dev/urandom ]; then
    candidate="$(LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 32)"
    if [ -n "$candidate" ]; then
      printf '%s' "$candidate"
      return 0
    fi
  fi
  printf '%s' "change_this_to_random_32_chars_now"
}

prepare_env_defaults_from_template() {
  if [ "$ENV_MODE" = "local_dev" ] && [ -f "$ENV_EXAMPLE" ]; then
    info "将参考 .env.example 作为本地开发默认值。"
  elif [ -f "$ENV_ECS_EXAMPLE" ]; then
    info "将参考 .env.ecs.example 作为默认值。"
  else
    warn "未找到示例 env 文件，将使用脚本内置默认值。"
  fi
}

configure_env_interactive() {
  step "3/8" "开始交互式配置 .env"
  print_line
  info "接下来会逐项询问配置，你可以直接回车使用默认值。"
  info "注：每个选项后面都写了用途说明，小白按推荐项选即可。"
  print_line

  NODE_ENV="$(choose_node_env)"
  info "说明：PORT 是容器内部端口，一般保持默认 5000。"
  PORT="$(prompt_default "容器内服务端口 PORT" "$PORT_DEFAULT")"
  APP_PORT="$(choose_app_port)"
  BASE_NODE_IMAGE="$(choose_base_node_image)"
  MONGO_IMAGE="$(choose_mongo_image)"
  info "说明：MONGODB_URI 是后端连接数据库地址，本项目默认不用改。"
  MONGODB_URI="$(prompt_default "数据库连接串 MONGODB_URI" "$MONGODB_URI_DEFAULT")"
  CORS_ORIGIN="$(choose_cors_origin)"

  step "4/8" "配置 JWT 密钥"
  JWT_SECRET_AUTO="$(generate_jwt_secret)"
  info "系统已随机生成 32 位 JWT_SECRET：$JWT_SECRET_AUTO"
  info "说明：JWT_SECRET 是登录令牌签名密钥，越随机越安全。"
  if prompt_yes_no "是否使用这个随机 JWT_SECRET？" "y"; then
    JWT_SECRET="$JWT_SECRET_AUTO"
  else
    JWT_SECRET="$(prompt_default "请输入 JWT_SECRET（至少 32 位）" "$JWT_SECRET_AUTO")"
  fi

  JWT_EXPIRES_IN="$(choose_jwt_exp)"
  REQUIRE_HTTPS="$(choose_require_https)"
  info "说明：下面三项是初始管理员账号，后续可在系统里修改。"
  ADMIN_USERNAME="$(prompt_default "管理员用户名 ADMIN_USERNAME" "$ADMIN_USERNAME_DEFAULT")"
  ADMIN_PASSWORD="$(prompt_default "管理员密码 ADMIN_PASSWORD" "$ADMIN_PASSWORD_DEFAULT")"
  ADMIN_EMAIL="$(prompt_default "管理员邮箱 ADMIN_EMAIL" "$ADMIN_EMAIL_DEFAULT")"
}

write_env_file() {
  step "5/8" "写入 .env 文件"
  if [ -f "$ENV_FILE" ]; then
    if prompt_yes_no ".env 已存在，是否覆盖？" "y"; then
      :
    else
      warn "你取消了覆盖 .env，安装流程终止。"
      exit 1
    fi
  fi

  cat >"$ENV_FILE" <<EOF
# 由 scripts/install.sh 自动生成
# 生成时间: $(date '+%Y-%m-%d %H:%M:%S')
# 环境模式: $ENV_MODE
NODE_ENV=$NODE_ENV
PORT=$PORT
APP_PORT=$APP_PORT
BASE_NODE_IMAGE=$BASE_NODE_IMAGE
MONGO_IMAGE=$MONGO_IMAGE
MONGODB_URI=$MONGODB_URI
CORS_ORIGIN=$CORS_ORIGIN
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=$JWT_EXPIRES_IN
REQUIRE_HTTPS=$REQUIRE_HTTPS
ADMIN_USERNAME=$ADMIN_USERNAME
ADMIN_PASSWORD=$ADMIN_PASSWORD
ADMIN_EMAIL=$ADMIN_EMAIL
EOF
  info "已生成：$ENV_FILE"
}

check_compose_command() {
  if docker compose version >/dev/null 2>&1; then
    return 0
  fi
  if command -v docker-compose >/dev/null 2>&1; then
    return 0
  fi
  return 1
}

deploy_now() {
  step "6/8" "部署选项"
  if ! prompt_yes_no "是否现在立即部署（执行 scripts/deploy.sh）？" "y"; then
    info "你选择了稍后部署。可手动执行：bash scripts/deploy.sh"
    return 0
  fi

  if ! ensure_docker_running; then
    warn "Docker 未就绪，已跳过自动部署。"
    return 0
  fi

  if ! check_compose_command; then
    warn "未检测到 docker compose / docker-compose，已跳过自动部署。"
    return 0
  fi

  if ! command -v bash >/dev/null 2>&1; then
    warn "未检测到 bash，无法执行 scripts/deploy.sh。"
    return 0
  fi

  bash "$ROOT_DIR/scripts/deploy.sh"
}

post_install_tips() {
  step "7/8" "可选 HTTPS 配置"
  if [ "$ENV_MODE" = "server_prod" ] && [ "$OS_TYPE" = "linux" ]; then
    if prompt_yes_no "是否现在配置 Nginx + HTTPS（需要已解析域名）？" "n"; then
      domain="$(prompt_default "请输入域名（例如 forum.example.com）" "")"
      email="$(prompt_default "请输入邮箱（用于申请证书）" "")"
      if [ -n "$domain" ] && [ -n "$email" ]; then
        if command -v sudo >/dev/null 2>&1; then
          sudo bash "$ROOT_DIR/scripts/setup-nginx-https.sh" --domain "$domain" --email "$email"
        else
          bash "$ROOT_DIR/scripts/setup-nginx-https.sh" --domain "$domain" --email "$email"
        fi
      else
        warn "域名或邮箱为空，已跳过 HTTPS 配置。"
      fi
    fi
  else
    info "当前环境不执行 HTTPS 自动配置。"
  fi
}

finish_summary() {
  step "8/8" "安装流程完成"
  info "环境模式：$ENV_MODE"
  info "系统类型：$OS_TYPE"
  info "配置文件：$ENV_FILE"
  print_line
  info "后续常用命令："
  info "1) 部署：bash scripts/deploy.sh"
  info "2) 更新：bash scripts/update.sh"
  info "3) 查看日志：docker compose logs -f app"
  print_line
}

main() {
  detect_os
  choose_env_mode
  install_docker_if_needed
  prepare_env_defaults_from_template
  configure_env_interactive
  write_env_file
  deploy_now
  post_install_tips
  finish_summary
}

main "$@"
