#!/usr/bin/env bash
set -euo pipefail

# 用法：
# 1) 有域名（Let's Encrypt）
#    bash scripts/setup-nginx-https.sh --domain forum.example.com --email admin@example.com
#
# 2) 无域名（仅 HTTP）
#    bash scripts/setup-nginx-https.sh --no-domain
#
# 3) 无域名（自签名 HTTPS，浏览器会提示不安全）
#    bash scripts/setup-nginx-https.sh --no-domain --self-signed

DOMAIN=""
EMAIL=""
APP_PORT="5000"
NO_DOMAIN="false"
SELF_SIGNED="false"
WITH_WWW="false"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-}"
      shift 2
      ;;
    --email)
      EMAIL="${2:-}"
      shift 2
      ;;
    --app-port)
      APP_PORT="${2:-5000}"
      shift 2
      ;;
    --no-domain)
      NO_DOMAIN="true"
      shift
      ;;
    --self-signed)
      SELF_SIGNED="true"
      shift
      ;;
    --with-www)
      WITH_WWW="true"
      shift
      ;;
    *)
      echo "Unknown arg: $1"
      exit 1
      ;;
  esac
done

if [[ "$NO_DOMAIN" == "false" && -z "$DOMAIN" ]]; then
  echo "Error: please set --domain or use --no-domain"
  exit 1
fi

if [[ "$NO_DOMAIN" == "false" && -z "$EMAIL" ]]; then
  echo "Error: domain mode requires --email"
  exit 1
fi

if [[ "$NO_DOMAIN" == "true" && -n "$DOMAIN" ]]; then
  echo "Error: --no-domain and --domain cannot be used together"
  exit 1
fi

if [[ "${EUID}" -ne 0 ]]; then
  echo "Please run as root (sudo)."
  exit 1
fi

if ! command -v apt-get >/dev/null 2>&1; then
  echo "This script currently supports Debian/Ubuntu (apt-get) only."
  exit 1
fi

SITE_NAME="magic-academy"
NGINX_CONF="/etc/nginx/sites-available/${SITE_NAME}"
NGINX_LINK="/etc/nginx/sites-enabled/${SITE_NAME}"

install_base_packages() {
  echo "[1/6] Installing base packages..."
  apt-get update -y
  apt-get install -y nginx curl
}

write_http_proxy_conf_domain() {
  local server_names="$DOMAIN"
  if [[ "$WITH_WWW" == "true" ]]; then
    server_names="$server_names www.$DOMAIN"
  fi

  cat > "$NGINX_CONF" <<EOF
server {
    listen 80;
    server_name $server_names;

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
}

write_http_proxy_conf_no_domain() {
  cat > "$NGINX_CONF" <<EOF
server {
    listen 80 default_server;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
}

write_https_self_signed_conf_no_domain() {
  mkdir -p /etc/nginx/ssl
  if [[ ! -f /etc/nginx/ssl/magic-academy.key || ! -f /etc/nginx/ssl/magic-academy.crt ]]; then
    echo "[4/6] Generating self-signed certificate..."
    openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
      -keyout /etc/nginx/ssl/magic-academy.key \
      -out /etc/nginx/ssl/magic-academy.crt \
      -subj "/CN=$(hostname)"
  fi

  cat > "$NGINX_CONF" <<EOF
server {
    listen 80 default_server;
    server_name _;
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl default_server;
    server_name _;

    ssl_certificate /etc/nginx/ssl/magic-academy.crt;
    ssl_certificate_key /etc/nginx/ssl/magic-academy.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF
}

enable_and_reload_nginx() {
  rm -f /etc/nginx/sites-enabled/default
  ln -sf "$NGINX_CONF" "$NGINX_LINK"
  nginx -t
  systemctl enable nginx
  systemctl restart nginx
}

setup_ufw() {
  if command -v ufw >/dev/null 2>&1; then
    if ufw status | grep -q "Status: active"; then
      if [[ "$NO_DOMAIN" == "false" || "$SELF_SIGNED" == "true" ]]; then
        ufw allow "Nginx Full" || true
      else
        ufw allow "Nginx HTTP" || true
      fi
    fi
  fi
}

setup_letsencrypt() {
  echo "[5/6] Installing certbot..."
  apt-get install -y certbot python3-certbot-nginx

  echo "[6/6] Requesting Let's Encrypt certificate..."
  local certbot_args=(--nginx --non-interactive --agree-tos -m "$EMAIL" -d "$DOMAIN" --redirect)
  if [[ "$WITH_WWW" == "true" ]]; then
    certbot_args+=(-d "www.$DOMAIN")
  fi
  certbot "${certbot_args[@]}"

  # 自动续期（certbot 包通常已安装 systemd timer，这里做一次兜底）
  (crontab -l 2>/dev/null; echo "0 3 * * * certbot renew --quiet") | crontab - || true
}

install_base_packages

echo "[2/6] Writing nginx config..."
if [[ "$NO_DOMAIN" == "true" ]]; then
  if [[ "$SELF_SIGNED" == "true" ]]; then
    write_https_self_signed_conf_no_domain
  else
    write_http_proxy_conf_no_domain
  fi
else
  write_http_proxy_conf_domain
fi

echo "[3/6] Enabling nginx site..."
enable_and_reload_nginx
setup_ufw

if [[ "$NO_DOMAIN" == "false" ]]; then
  setup_letsencrypt
  echo "Done. HTTPS is enabled for: https://${DOMAIN}"
elif [[ "$SELF_SIGNED" == "true" ]]; then
  echo "Done. Self-signed HTTPS enabled (browser will show security warning)."
else
  echo "Done. HTTP reverse proxy enabled at port 80."
  echo "Tip: Without domain you cannot get trusted HTTPS cert. Use a domain for Let's Encrypt."
fi
