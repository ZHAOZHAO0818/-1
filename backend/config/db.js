const mongoose = require('mongoose');
const { env } = require('./env');

// 数据库连接入口：服务启动时先调用
async function connectDB() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    // 数据库不可用时直接退出，避免应用“假启动”
    process.exit(1);
  }
}

module.exports = { connectDB };
