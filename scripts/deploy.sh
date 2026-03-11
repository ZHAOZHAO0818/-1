#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE_CMD=""

echo "[1/6] Checking prerequisites..."
if ! command -v docker >/dev/null 2>&1; then
  echo "Error: docker is not installed"
  exit 1
fi

if docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose"
else
  echo "Error: neither 'docker compose' nor 'docker-compose' is available"
  exit 1
fi

if [ ! -f ".env" ]; then
  echo "Error: .env not found in project root."
  echo "Please copy .env.ecs.example to .env and update values first."
  exit 1
fi

APP_PORT="$(grep -E '^APP_PORT=' .env | tail -n1 | cut -d '=' -f2- | tr -d '[:space:]' || true)"
if [ -z "$APP_PORT" ]; then
  APP_PORT="5000"
fi

echo "Using compose command: $COMPOSE_CMD"
echo "Using app host port: $APP_PORT"

echo "[2/6] Pulling latest base images..."
$COMPOSE_CMD pull --ignore-pull-failures || true

echo "[3/6] Building app image..."
$COMPOSE_CMD build --pull

echo "[4/6] Starting containers (app + mongo)..."
$COMPOSE_CMD up -d --remove-orphans

echo "[5/6] Waiting for MongoDB to become healthy..."
for i in {1..40}; do
  mongo_health="$(docker inspect -f '{{.State.Health.Status}}' magic-academy-mongo 2>/dev/null || true)"
  if [ "$mongo_health" = "healthy" ]; then
    echo "MongoDB is healthy"
    break
  fi
  if [ "$i" -eq 40 ]; then
    echo "MongoDB health check failed. Showing logs:"
    $COMPOSE_CMD logs --tail=120 mongo || true
    exit 1
  fi
  sleep 2
done

echo "[6/6] Health checking app..."
for i in {1..30}; do
  if curl -fsS "http://127.0.0.1:${APP_PORT}/health" >/dev/null 2>&1; then
    echo "Deploy success: http://127.0.0.1:${APP_PORT}/health is OK"
    $COMPOSE_CMD ps
    exit 0
  fi
  sleep 2
done

echo "Deploy finished but health check failed. Showing last logs:"
$COMPOSE_CMD logs --tail=120 app
exit 1
