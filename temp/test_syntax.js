// 测试TT好感度系统代码的语法正确性
// 模拟seal对象
const seal = {
    ext: {
        new: function(name, version, description) {
            return {
                cmdMap: {},
                newCmdExecuteResult: function(success) {
                    return { success: success };
                }
            };
        },
        register: function(ext) {
            return true;
        }
    },
    store: {
        get: function(key) {
            return null;
        },
        set: function(key, value) {
            return true;
        }
    },
    replyToSender: function(ctx, msg, reply) {
        console.log('Reply:', reply);
    }
};

// 加载TT好感度系统代码
try {
    const fs = require('fs');
    const code = fs.readFileSync('TI好感度系统.js', 'utf8');
    
    // 移除文件开头的元数据注释
    const cleanedCode = code.replace(/^\/\*[\s\S]*?\*\/\s*/, '');
    
    // 执行代码
    eval(cleanedCode);
    
    console.log('代码加载成功，语法正确！');
    
    // 测试基本功能
    console.log('测试基本功能...');
    
    // 测试用户配置初始化
    const testUserId = '123456';
    if (typeof initUserConfig === 'function') {
        initUserConfig(testUserId);
        console.log('用户配置初始化成功');
    }
    
    // 测试获取用户配置
    if (typeof getUserConf === 'function') {
        const favor = getUserConf(testUserId, 'favor', 0);
        console.log('获取用户好感度成功:', favor);
    }
    
    console.log('测试完成！');
} catch (error) {
    console.error('代码加载失败:', error);
    console.error('错误详情:', error.stack);
}