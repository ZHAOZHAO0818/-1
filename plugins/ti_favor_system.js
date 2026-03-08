// 原文件名: TI好感度系统.js
// ==UserScript==
// @name TT好感度系统
// @author 用户
// @version 1.0.0
// @description TI骰子好感度系统 - 支持签到、互动和好感度管理
// @timestamp 2024-01-01
// @license Apache-2.0
// @homepageURL https://github.com/sealdice/javascript
// ==/UserScript==

/**
 * TT骰子好感度系统 - JS 扩展版
 * 核心功能：根据用户指令触发好感度互动，低好感度时随机扣1-6点（骰子机制）
 * 好感度范围：-100 到 100
 * 骰子自称为 TI，是魔族首领
 */

// 全局存储对象
let userConfigs = {};

// 尝试使用环境提供的存储API
function loadConfig() {
    try {
        // 检查是否存在seal存储API
        if (typeof seal !== 'undefined' && seal.store && typeof seal.store.get === 'function') {
            const data = seal.store.get('tt_affection_config');
            if (data) {
                userConfigs = JSON.parse(data);
            }
        }
    } catch (error) {
        userConfigs = {};
    }
}

// 保存配置文件
function saveConfig() {
    try {
        // 检查是否存在seal存储API
        if (typeof seal !== 'undefined' && seal.store && typeof seal.store.set === 'function') {
            seal.store.set('tt_affection_config', JSON.stringify(userConfigs));
        }
    } catch (error) {
    }
}

// ========== 核心工具函数 ==========
/**
 * 获取用户配置项
 * @param {string} userId - 用户唯一标识
 * @param {string} key - 配置键名
 * @param {any} defaultValue - 默认值
 * @returns {any} - 配置值
 */
function getUserConf(userId, key, defaultValue) {
    const userKey = `user_${userId}_${key}`;
    return userConfigs[userKey] !== undefined ? userConfigs[userKey] : defaultValue;
}

/**
 * 设置用户配置项
 * @param {string} userId - 用户唯一标识
 * @param {string} key - 配置键名
 * @param {any} value - 要设置的值
 */
function setUserConf(userId, key, value) {
    const userKey = `user_${userId}_${key}`;
    userConfigs[userKey] = value;
    // 保存配置文件
    saveConfig();
}

/**
 * 初始化用户配置（确保用户记录存在）
 * @param {string} userId - 用户唯一标识
 */
function initUserConfig(userId) {
    const firstCreate = getUserConf(userId, "firstCreate", 0);
    if (firstCreate === 0) {
        // 首次创建用户记录
        const timestamp = Math.floor(Date.now() / 1000);
        setUserConf(userId, "firstCreate", timestamp);
        setUserConf(userId, "lastUpdate", timestamp);
        setUserConf(userId, "favor", 0); // 初始好感度
        setUserConf(userId, "trust", 0); // 初始信任度
        setUserConf(userId, "nick", ""); // 初始昵称为空
    }
}

/**
 * 更新用户时间戳
 * @param {string} userId - 用户唯一标识
 */
function updateUserTimestamp(userId) {
    const timestamp = Math.floor(Date.now() / 1000);
    setUserConf(userId, "lastUpdate", timestamp);
}

// ========== 工具函数 ==========
/**
 * 生成指定范围的随机整数
 * @param {number} min - 最小值（包含）
 * @param {number} max - 最大值（包含）
 * @returns {number} - 随机整数
 */
function ranint(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 获取用户昵称
 * @param {string} userId - 用户唯一标识
 * @returns {string} - 用户昵称
 */
function getUserName(userId) {
    // 优先使用nick字段，其次使用旧的userName设置
    const nick = getUserConf(userId, "nick", "");
    if (nick) {
        return nick;
    }
    return getUserConf(userId, "userName", `用户${userId}`);
}

/**
 * 设置用户昵称
 * @param {string} userId - 用户唯一标识
 * @param {string} name - 用户昵称
 */
function setUserName(userId, name) {
    // 存储到nick字段
    setUserConf(userId, "nick", name);
    updateUserTimestamp(userId);
}

// ========== 好感度互动逻辑 ==========
/**
 * 处理好感度互动
 * @param {Object} msg - 消息对象
 * @param {string} interactionType - 互动类型
 * @returns {string} - 回复消息
 */
function handleAffectionInteraction(msg, interactionType) {
    const userId = msg.fromQQ || msg.user_id;
    // 初始化用户配置
    initUserConfig(userId);
    let favor = getUserConf(userId, "favor", 0);
    const trust = getUserConf(userId, "trust", 0);
    const userName = getUserName(userId);

    let reply = "";

    // 根据互动类型处理
    switch (interactionType) {
        case "kiss":
            reply = handleKissInteraction(msg, favor);
            break;
        case "sign":
            // 检查是否已经签到过
            const lastSign = getUserConf(userId, "lastSign", 0);
            const now = Math.floor(Date.now() / 1000);
            const oneDay = 24 * 60 * 60;

            if (now - lastSign < oneDay) {
                return `你今天已经签到过了，明天再来吧！`;
            }

            reply = handleSignInteraction(msg, favor);
            // 记录签到时间
            setUserConf(userId, "lastSign", now);
            break;
        default:
            reply = "未知互动类型";
    }

    return reply;
}

/**
 * 处理亲吻互动
 * @param {Object} msg - 消息对象
 * @param {number} favor - 当前好感度
 * @returns {string} - 回复消息
 */
function handleKissInteraction(msg, favor) {
    const userId = msg.fromQQ || msg.user_id;
    const userName = getUserName(userId);

    // 获取当前时间和最后亲吻时间
    const now = Date.now();
    const lastKiss = getUserConf(userId, 'lastKiss') || 0;

    // 检查是否在24小时内已经亲吻过
    const hoursPassed = (now - lastKiss) / (1000 * 60 * 60);

    // 生成好感度变化
    let affectionChange = 0;
    if (hoursPassed >= 24) {
        // 24小时内首次亲吻，增加好感度
        affectionChange = ranint(1, 6);
        // 更新最后亲吻时间
        setUserConf(userId, 'lastKiss', now);
    } else {
        // 24小时内重复亲吻，倒扣好感度
        affectionChange = -ranint(1, 6);
    }

    // 计算新好感度，确保在-100到100之间
    let newFavor = Math.min(100, Math.max(-100, favor + affectionChange));

    // 计算信任度变化
    let newTrust = getUserConf(userId, "trust", 0);
    if (affectionChange > 0) {
        // 好感度增加时，信任度也增加
        newTrust = Math.min(100, newTrust + 1);
    } else if (affectionChange < 0) {
        // 好感度减少时，信任度也减少
        newTrust = Math.max(0, newTrust - 1);
    }

    // 保存新的好感度和信任度
    setUserConf(userId, "favor", newFavor);
    setUserConf(userId, "trust", newTrust);
    updateUserTimestamp(userId);

    // 根据好感度范围生成回复
    let reply = "";
    if (newFavor < 0) {
        if (newFavor < -50) {
            const replies = [
                `杀了你！（好感度：${newFavor}，信任度：${newTrust}）`,
                `滚远点！（好感度：${newFavor}，信任度：${newTrust}）`,
                `别碰我，否则后果自负！（好感度：${newFavor}，信任度：${newTrust}）`
            ];
            reply = replies[ranint(0, replies.length - 1)];
        } else {
            const replies = [
                `讨厌你！（好感度：${newFavor}，信任度：${newTrust}）`,
                `离我远点！（好感度：${newFavor}，信任度：${newTrust}）`,
                `别碰我！（好感度：${newFavor}，信任度：${newTrust}）`
            ];
            reply = replies[ranint(0, replies.length - 1)];
        }
    } else if (newFavor < 20) {
        const replies = [
            `不熟（好感度：${newFavor}，信任度：${newTrust}）`,
            `别碰我（好感度：${newFavor}，信任度：${newTrust}）`,
            `（躲开）（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    } else if (newFavor < 40) {
        const replies = [
            `不许碰！（好感度：${newFavor}，信任度：${newTrust}）`,
            `别靠近我！（好感度：${newFavor}，信任度：${newTrust}）`,
            `保持距离！（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    } else if (newFavor < 50) {
        const replies = [
            `嗯...（好感度：${newFavor}，信任度：${newTrust}）`,
            `这样不太好吧...（好感度：${newFavor}，信任度：${newTrust}）`,
            `有点突然...（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    } else if (newFavor < 70) {
        const replies = [
            `可亲手（好感度：${newFavor}，信任度：${newTrust}）`,
            `可以碰一下...（好感度：${newFavor}，信任度：${newTrust}）`,
            `勉强允许...（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    } else if (newFavor < 80) {
        const replies = [
            `可以哦（好感度：${newFavor}，信任度：${newTrust}）`,
            `没问题（好感度：${newFavor}，信任度：${newTrust}）`,
            `嗯，好的（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    } else {
        const replies = [
            `亲爱的${userName}，我也爱你~（好感度：${newFavor}，信任度：${newTrust}）`,
            `我的爱人${userName}，你来了~（好感度：${newFavor}，信任度：${newTrust}）`,
            `欢迎回来，亲爱的${userName}（好感度：${newFavor}，信任度：${newTrust}）`
        ];
        reply = replies[ranint(0, replies.length - 1)];
    }

    return reply;
}

/**
 * 处理签到互动
 * @param {Object} msg - 消息对象
 * @param {number} favor - 当前好感度
 * @returns {string} - 回复消息
 */
function handleSignInteraction(msg, favor) {
    const userId = msg.fromQQ || msg.user_id;
    const userName = getUserName(userId);

    // 签到获得3-8点好感度
    const affectionChange = ranint(3, 8);
    const newFavor = Math.min(100, favor + affectionChange);

    // 签到获得2点信任度
    let newTrust = getUserConf(userId, "trust", 0);
    newTrust = Math.min(100, newTrust + 2);

    // 保存新的好感度和信任度
    setUserConf(userId, "favor", newFavor);
    setUserConf(userId, "trust", newTrust);
    updateUserTimestamp(userId);

    // 签到对话互动
    const signReplies = [
        `${userName}，今天也来和我互动了呢！获得${affectionChange}点好感度和2点信任度。（当前好感度：${newFavor}，信任度：${newTrust}）`,
        `欢迎回来，${userName}！签到成功，获得${affectionChange}点好感度和2点信任度。要继续保持哦！`,
        `嗯？是${userName}啊，今天也来了呢~ 获得${affectionChange}点好感度和2点信任度。（当前好感度：${newFavor}，信任度：${newTrust}）`,
        `哦呀，${userName}又来签到了？不错不错，获得${affectionChange}点好感度和2点信任度。继续努力吧！`,
        `你好呀，${userName}！签到成功，获得${affectionChange}点好感度和2点信任度。（当前好感度：${newFavor}，信任度：${newTrust}）`
    ];

    const randomReply = signReplies[ranint(0, signReplies.length - 1)];
    return randomReply;
}

/**
 * 查看好感度
 * @param {Object} msg - 消息对象
 * @returns {string} - 回复消息
 */
function getAffection(msg) {
    const userId = msg.fromQQ || msg.user_id;
    // 初始化用户配置
    initUserConfig(userId);
    const favor = getUserConf(userId, "favor", 0);
    const trust = getUserConf(userId, "trust", 0);
    const userName = getUserName(userId);
    return `亲爱的${userName}，当前好感度：${favor}，信任度：${trust}。`;
}

// ========== 指令匹配与触发 ==========
/**
 * 处理消息
 * @param {Object} msg - 消息对象
 * @returns {string} - 回复消息
 */
function onMessage(msg) {
    const content = msg.content;
    const userId = msg.fromQQ || msg.user_id;

    // 匹配设置昵称指令
    const nicknameMatch = content.match(/^\.nn\s+(.*)$/);
    if (nicknameMatch) {
        const nickname = nicknameMatch[1];
        setUserName(userId, nickname);
        return `昵称设置成功！以后我会叫你${nickname}。`;
    }

    // 匹配签到指令
    if (content === ".签到") {
        return handleAffectionInteraction(msg, "sign");
    }

    // 匹配亲吻指令
    if (content === ".亲亲") {
        return handleAffectionInteraction(msg, "kiss");
    }

    // 匹配查看好感度指令
    if (content === ".查看好感度") {
        return getAffection(msg);
    }

    // 匹配LOVE指令（管理员专用）
    const loveMatch = content.match(/^\.LOVE\s+(\d+)$/);
    if (loveMatch) {
        // 这里需要在实际执行时检查管理员权限
        return "LOVE指令需要通过.TT命令执行，并且需要管理员权限";
    }

    // 其他指令不处理
    return "";
}

// ========== 海豹插件导出 ==========
if (typeof seal !== 'undefined') {

    try {
        // 加载配置文件
        loadConfig();
        // 首先检查是否已经存在
        let ext = seal.ext.find('TT好感度系统');
        if (!ext) {
            ext = seal.ext.new('TT好感度系统', '用户', '1.0.0');
            seal.ext.register(ext);

            // 简单的命令处理函数
            function handleCommand(cmd, msg, args, ctx) {
                let reply = '';

                // 构建消息对象
                let userId = msg.user_id ? msg.user_id.toString() :
                            msg.fromQQ ? msg.fromQQ :
                            ctx.userId ? ctx.userId.toString() :
                            msg.sender?.user_id?.toString() ||
                            msg.sender?.fromQQ?.toString() ||
                            msg.author?.id?.toString() ||
                            msg.member?.user?.id?.toString() ||
                            msg.user?.id?.toString() ||
                            msg.id?.toString() ||
                            ctx.user_id?.toString() ||
                            ctx.fromQQ?.toString() ||
                            null;

                if (!userId) {
                    // 尝试从消息内容中提取QQ号
                    const qqMatch = msg.content.match(/\d{5,11}/);
                    if (qqMatch) {
                        userId = qqMatch[0];
                    } else {
                        // 生成基于消息来源的临时ID，确保同一用户获得相同ID
                        const sourceInfo = `${msg.author?.username || ''}_${msg.author?.discriminator || ''}_${msg.channel?.id || ''}`;
                        const hash = sourceInfo || JSON.stringify(msg) + JSON.stringify(ctx);
                        let hashValue = 0;
                        for (let i = 0; i < hash.length; i++) {
                            hashValue = ((hashValue << 5) - hashValue) + hash.charCodeAt(i);
                            hashValue = hashValue & hashValue;
                        }
                        userId = `temp_${Math.abs(hashValue)}`;
                    }
                }
                const messageObj = {
                    fromQQ: userId,
                    content: ''
                };

                // 处理不同命令
                if (cmd === 'nn') {
                    // 设置昵称
                    const nickname = args.join(' ');
                    if (nickname) {
                        messageObj.content = `.nn ${nickname}`;
                        reply = onMessage(messageObj);
                    } else {
                        reply = '请输入昵称，例如：.TT nn 小明';
                    }
                } else if (cmd === '签到') {
                    // 签到
                    messageObj.content = '.签到';
                    reply = onMessage(messageObj);
                } else if (cmd === '亲亲') {
                    // 亲亲
                    messageObj.content = '.亲亲';
                    reply = onMessage(messageObj);
                } else if (cmd === '查看好感度') {
                    // 查看好感度
                    messageObj.content = '.查看好感度';
                    reply = onMessage(messageObj);
                } else if (cmd === 'LOVE' || cmd === 'love') {
                    // LOVE指令（管理员专用）
                    const power = ctx.privilegeLevel || 0;
                    if (power >= 50) {
                        const loveValue = parseInt(args[0]) || 0;
                        if (loveValue > 0 && loveValue <= 100) {
                            const userId = messageObj.fromQQ;
                            initUserConfig(userId);
                            let favor = getUserConf(userId, "favor", 0);
                            const newFavor = Math.min(100, favor + loveValue);
                            setUserConf(userId, "favor", newFavor);
                            updateUserTimestamp(userId);
                            const userName = getUserName(userId);
                            reply = `已为${userName}增加${loveValue}点好感度！当前好感度：${newFavor}`;
                        } else {
                            reply = '请输入1-100之间的数值，例如：.TT LOVE 50';
                        }
                    } else {
                        reply = '你没有权限使用此指令，需要管理员权限';
                    }
                } else if (cmd === 'help' || !cmd) {
                    // 显示帮助
                    reply = 'TT好感度系统命令：\n.TT nn <昵称> - 设置昵称\n.TT 签到 - 获得好感度和信任度\n.TT 亲亲 - 与骰子互动\n.TT 查看好感度 - 查看当前数值\n.TT LOVE <数值> - 增加好感度（管理员专用，最高100）\n.TT help - 显示帮助';
                } else {
                    // 未知命令
                    reply = '未知命令，请使用 .TT help 查看帮助';
                }

                if (reply) {
                    // 尝试不同的回复方式
                    try {
                        if (seal.replyToSender) {
                            seal.replyToSender(ctx, msg, reply);
                        } else if (msg.reply) {
                            msg.reply(reply);
                        } else if (seal.reply) {
                            seal.reply(msg, reply);
                        }
                    } catch (e) {
                    }
                }
            }

            // 创建TT命令项
            const ttCmd = seal.ext.newCmdItemInfo();
            ttCmd.name = 'TT';
            ttCmd.help = 'TT好感度系统命令';
            ttCmd.usage = '.TT <命令> [参数]';

            ttCmd.solve = function(ctx, msg, args) {
                // 解析命令参数
                try {
                    let cmd = '';
                    let cmdArgs = [];

                    // 尝试不同的参数获取方式
                    if (args && typeof args.getArgN === 'function') {
                        // 方法1：使用getArgN
                        cmd = args.getArgN(1) || '';

                        // 尝试获取最多10个参数
                        for (let i = 2; i < 12; i++) {
                            const arg = args.getArgN(i);
                            if (arg) {
                                cmdArgs.push(arg);
                            } else {
                                break;
                            }
                        }
                    } else if (args && Array.isArray(args)) {
                        // 方法2：如果args是数组
                        cmd = args[1] || '';
                        cmdArgs = args.slice(2);
                    } else if (msg && msg.content) {
                        // 方法3：直接从消息内容解析
                        const parts = msg.content.substring(4).trim().split(/\s+/);
                        cmd = parts[0] || '';
                        cmdArgs = parts.slice(1);
                    }

                    handleCommand(cmd, msg, cmdArgs, ctx);
                } catch (e) {
                    // 尝试直接处理消息
                    if (msg && msg.content) {
                        const parts = msg.content.substring(4).trim().split(/\s+/);
                        const cmd = parts[0] || '';
                        const cmdArgs = parts.slice(1);
                        handleCommand(cmd, msg, cmdArgs, ctx);
                    }
                }

                return seal.ext.newCmdExecuteResult(true);
            };

            // 将命令注册到扩展中
            ext.cmdMap['TT'] = ttCmd;
        } else {
        }
    } catch (error) {
    }
}