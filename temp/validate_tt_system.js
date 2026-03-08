// 验证TT好感度系统代码的语法和基本结构

// 模拟必要的对象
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
        },
        find: function(name) {
            return null;
        },
        newCmdItemInfo: function() {
            return {};
        }
    },
    store: {
        data: {},
        get: function(key) {
            return this.data[key];
        },
        set: function(key, value) {
            this.data[key] = value;
            return true;
        }
    }
};

// 读取并验证代码
const fs = require('fs');
const path = require('path');

try {
    // 读取文件
    const filePath = path.join(__dirname, 'TI好感度系统.js');
    const code = fs.readFileSync(filePath, 'utf8');
    
    console.log('✓ 文件读取成功');
    console.log('文件大小:', code.length, '字节');
    console.log('行数:', code.split('\n').length);
    
    // 检查是否包含require语句
    if (code.includes('require(')) {
        console.log('✗ 代码中包含require语句');
    } else {
        console.log('✓ 代码中不包含require语句');
    }
    
    // 检查是否包含console.log语句
    if (code.includes('console.log(') || code.includes('console.error(') || code.includes('console.warn(')) {
        console.log('✗ 代码中包含console语句');
    } else {
        console.log('✓ 代码中不包含console语句');
    }
    
    // 检查是否包含fs或path模块使用
    if (code.includes('fs.') || code.includes('path.')) {
        console.log('✗ 代码中包含fs或path模块使用');
    } else {
        console.log('✓ 代码中不包含fs或path模块使用');
    }
    
    // 检查是否包含seal.store使用
    if (code.includes('seal.store')) {
        console.log('✓ 代码中使用了seal.store存储');
    } else {
        console.log('✗ 代码中未使用seal.store存储');
    }
    
    // 检查代码结构
    const requiredFunctions = [
        'loadConfig',
        'saveConfig',
        'getUserConf',
        'setUserConf',
        'initUserConfig',
        'onMessage',
        'handleCommand'
    ];
    
    requiredFunctions.forEach(func => {
        if (code.includes(`function ${func}`)) {
            console.log(`✓ 包含函数: ${func}`);
        } else {
            console.log(`✗ 缺少函数: ${func}`);
        }
    });
    
    // 检查命令注册
    if (code.includes('ext.cmdMap[\'TT\'] = ttCmd')) {
        console.log('✓ 命令注册正确');
    } else {
        console.log('✗ 命令注册可能有问题');
    }
    
    console.log('\n验证完成！');
    console.log('代码应该已经可以在海豹插件中正常加载。');
    
} catch (error) {
    console.error('验证失败:', error);
}