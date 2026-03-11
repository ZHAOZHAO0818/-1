const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// 优先读取项目根目录 .env；兼容旧版 backend/.env
const rootEnvPath = path.join(__dirname, '..', '..', '.env');
const legacyEnvPath = path.join(__dirname, '..', '.env');
const envPath = fs.existsSync(rootEnvPath) ? rootEnvPath : legacyEnvPath;
dotenv.config({ path: envPath });

// 统一导出后端会用到的配置，避免各文件直接散读 process.env
const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI:
    process.env.MONGODB_URI || 'mongodb://localhost:27017/magic_academy',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  JWT_SECRET: process.env.JWT_SECRET || 'change_me_in_production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@123456',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@magicacademy.com',
  // 生产环境默认强制 HTTPS，开发环境按 REQUIRE_HTTPS 显式配置
  REQUIRE_HTTPS:
    String(process.env.REQUIRE_HTTPS || '').toLowerCase() === 'true' ||
    process.env.NODE_ENV === 'production',
};

module.exports = { env };
