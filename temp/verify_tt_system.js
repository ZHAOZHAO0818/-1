// 验证TT好感度系统代码
console.log('验证TT好感度系统代码...');

// 检查是否有require语句
const fs = require('fs');
const path = require('path');
const ttSystemPath = path.join(__dirname, 'TI好感度系统.js');

try {
    const content = fs.readFileSync(ttSystemPath, 'utf8');
    
    // 检查是否有require语句
    const hasRequire = /require\(/g.test(content);
    if (hasRequire) {
        console.error('错误：代码中仍然包含require语句');
        const matches = content.match(/require\([^)]+\)/g);
        console.error('找到的require语句:', matches);
    } else {
        console.log('✅ 代码中没有require语句');
    }
    
    // 检查语法是否正确
    try {
        eval(content);
        console.log('✅ 代码语法正确');
    } catch (syntaxError) {
        console.error('错误：代码语法错误:', syntaxError.message);
    }
    
    // 检查存储相关代码
    const hasSealStore = /seal\.store/g.test(content);
    if (hasSealStore) {
        console.log('✅ 代码使用seal.store进行存储');
    } else {
        console.warn('警告：代码中没有使用seal.store');
    }
    
    console.log('验证完成！');
    
} catch (error) {
    console.error('验证失败:', error.message);
}