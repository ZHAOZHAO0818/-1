ARG BASE_NODE_IMAGE=node:20-alpine
FROM ${BASE_NODE_IMAGE}

WORKDIR /app

# 先安装依赖，利用缓存加快重复构建
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev

# 复制业务代码
COPY backend ./backend
COPY frontend ./frontend

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "backend/server.js"]
