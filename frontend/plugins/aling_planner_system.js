// 原文件名: 阿灵企划系统 (1).js
// ==UserScript==
// @name         阿灵企划系统
// @author       佑尧
// @version      1.0.0
// @description  指令：积分 数量@玩家（管理员可用）、商店列表、购买 学分、背包/学分、积分（积分查询）、排行榜、创建队伍、绑定队伍、队伍信息、队伍信息 队伍名称、队伍信息 列表
// @timestamp    2025-11-1
// ==/UserScript==

// 首先检查是否已经存在
let ext = seal.ext.find('阿灵企划系统');
if (!ext) {
    ext = seal.ext.new('阿灵企划系统', '佑尧', '1.0.0');
    seal.ext.register(ext);

    function 获取用户标识(ctx) {
        return ctx.userId || ctx.player?.userId || ctx.playerId || '';
    }

    function 获取用户名称(ctx) {
        return ctx.player?.name || '未知用户';
    }

   function 获取其他用户上下文(ctx,groupId,playerId){
    //以其他用户身份发送指令
    const msg = seal.newMessage();//创建一个空的消息对象
    msg.messageType="group";
    msg.groupId=groupId;
    msg.sender.userId=playerId;
    const playerctx=seal.createTempCtx(ctx.endPoint,msg);//创建临时上下文
    return playerctx;
}

   function 获取用户积分(playerctx){
    let score=seal.vars.intGet(playerctx,`$m阿灵积分`)||0;
    return score;
   }

   function 获取所有队伍(groupId) {
        try {
            let teams = JSON.parse(ext.storageGet(`${groupId}_teams`) || '[]');
            return teams||[];
        } catch (error) {
            console.error(`加载队伍数据失败:`, error);
            return [];
        }
    }

    function 获取玩家所在队伍(groupId, 用户标识) {
        const teams = 获取所有队伍(groupId);
        console.log('查找玩家所在队伍:', { 用户标识, teams });

        const 玩家队伍 = teams.find(team =>
            team.members.some(member => {
                const 匹配 = member.id === 用户标识;
                if (匹配) {
                    console.log('找到玩家队伍:', { 队伍: team.name, 成员: member });
                }
                return 匹配;
            })
        );
        console.log('玩家所在队伍结果:', 玩家队伍 ? 玩家队伍.name : '未找到');
        return 玩家队伍;
    }

    function 保存所有队伍(groupId, teams) {
        ext.storageSet(`${groupId}_teams`, JSON.stringify(teams));
    }

    function scoreList(studentID,newscore,groupId,studentName){
            try {
            let scoreList = JSON.parse(ext.storageGet(`${groupId}_scoreList`) || '[]');
            const listIndex=scoreList.findIndex(item=>item.id===studentID);
            if(listIndex!==-1){
                scoreList[listIndex].score=newscore;
                scoreList[listIndex].name=studentName;
            }else{
            const newstudent={
            id:studentID,
            name:studentName,
            score:newscore
            };
            scoreList.push(newstudent);
        }
        scoreList.sort((a,b)=>b.score-a.score);
        ext.storageSet(`${groupId}_scoreList`,JSON.stringify(scoreList));
        return scoreList||[];
        } catch (error) {
            console.error(`加载失败:`, error);
            return [];
        }


    }

const createTeam = seal.ext.newCmdItemInfo();
createTeam.name = '创建队伍'; // 指令名字，可用中文
createTeam.help = '.创建队伍 队伍名字';
createTeam.solve = (ctx, msg, cmdArgs) => {
    let TeamName = cmdArgs.getArgN(1);
    if(!TeamName){
        seal.replyToSender(ctx, msg, `没有队伍名，这样不行。`);
        return seal.ext.newCmdExecuteResult(true);
    }
    let playerId=获取用户标识(ctx);
    let playerName=获取用户名称(ctx);
    let groupId=ctx.group.groupId;
    let playerTeam=获取玩家所在队伍(groupId,playerId);
    if(!playerTeam){
        //开始创建队伍
        const teams=获取所有队伍(groupId);
        if(teams.some(team=>team.name===TeamName)){
            seal.replyToSender(ctx, msg, `${TeamName}已经存在了。加入即可。`);
            return seal.ext.newCmdExecuteResult(true);
        }
        const 队伍={
            name:TeamName,
            members:[{
                id:playerId,
                name:playerName
            }],
            score:0,
            sparePro:{}
        };
        teams.push(队伍);
        保存所有队伍(groupId,teams);
        seal.replyToSender(ctx, msg, `${TeamName}？不错的选择，${playerName}。`);
        return seal.ext.newCmdExecuteResult(true);
    }else{
        seal.replyToSender(ctx, msg, `你已经在${playerTeam.name}中了，要退出吗？先使用.退出队伍指令吧。`);
        return seal.ext.newCmdExecuteResult(true);
    }
};



const joinTeam = seal.ext.newCmdItemInfo();
joinTeam.name = '绑定队伍'; // 指令名字，可用中文
joinTeam.help = '.加入/绑定队伍 队伍名';
joinTeam.solve = (ctx, msg, cmdArgs) => {
    let TeamName = cmdArgs.getArgN(1);
    if(!TeamName){
        seal.replyToSender(ctx, msg, `没有队伍名，这样不行。`);
        return seal.ext.newCmdExecuteResult(true);}
    let playerId=获取用户标识(ctx);
    let playerName=获取用户名称(ctx);
    let groupId=ctx.group.groupId;
    let playerTeam=获取玩家所在队伍(groupId,playerId);
    let teams=获取所有队伍(groupId);
    if(!playerTeam){
        if(!teams.some(team=>team.name===TeamName)){
            seal.replyToSender(ctx, msg, `${TeamName}不存在。检查或者创立一个吧。`);
            return seal.ext.newCmdExecuteResult(true);
        }
        const player={
            id:playerId,
            name:playerName
        };
        let team=teams.find(team=>team.name===TeamName)
        team.members.push(player);

        保存所有队伍(groupId,teams);
        seal.replyToSender(ctx, msg, `${team.name}？一个不错的选择。\n【${player.name}已加入该队伍。】`);
        return seal.ext.newCmdExecuteResult(true);
    }else{
        seal.replyToSender(ctx, msg, `你已经在${playerTeam.name}中了，要退出吗？先使用.退出队伍指令吧。`);
        return seal.ext.newCmdExecuteResult(true);
    }
};

const exitTeam = seal.ext.newCmdItemInfo();
exitTeam.name = '退出队伍';
exitTeam.help = '.退出队伍无需加队伍名';
exitTeam.solve = (ctx, msg, cmdArgs) => {

    let groupId=ctx.group.groupId;
    let playerId=获取用户标识(ctx);
    let playerName=获取用户名称(ctx);
    let playerTeam=获取玩家所在队伍(groupId,playerId);
    let teams=获取所有队伍(groupId);
    if(!playerTeam){
        seal.replyToSender(ctx, msg, `${playerName}还没有加入任何队伍，无法退出。`);
        return seal.ext.newCmdExecuteResult(true);
    }
    const teamIndex=teams.findIndex(team=>team.name===playerTeam.name);//找到对应队伍的索引
    teams[teamIndex].members=teams[teamIndex].members.filter(member=>member.id!==playerId);
    保存所有队伍(groupId,teams);
    seal.replyToSender(ctx, msg, `${playerName}，要离开【${playerTeam.name}】了？祝你好运。\n【${playerName}已退出队伍。】`);
    return seal.ext.newCmdExecuteResult(true);

};

const infoTeam = seal.ext.newCmdItemInfo();
infoTeam.name = '队伍信息'; // 指令名字，可用中文
infoTeam.help = '队伍信息/队伍信息 队伍名/队伍列表';
infoTeam.solve = (ctx, msg, cmdArgs) => {
    let msgget = cmdArgs.getArgN(1);
    let groupId=ctx.group.groupId;
    let playerId=获取用户标识(ctx);
    let playerName=获取用户名称(ctx);
    let playerTeam=获取玩家所在队伍(groupId,playerId);
    let teams=获取所有队伍(groupId);
    if (!msgget) {
        if(!playerTeam){
            seal.replyToSender(ctx, msg, `${playerName}尚未加入队伍。\n若需获取所有队伍，请使用【.队伍信息 列表】`);
            return seal.ext.newCmdExecuteResult(true);
        }
        let text=`${playerTeam.name}队伍队员如下：\n`
        text+=playerTeam.members.map(member=>member.name).join(`\n`);
        seal.replyToSender(ctx, msg, text);
        return seal.ext.newCmdExecuteResult(true);
    }
    switch (msgget) {
        case 'help': {
            const ret = seal.ext.newCmdExecuteResult(true);
            ret.showHelp = true;
            return ret;
        }
        case'列表': {
            let text=`当前队伍有：\n`
            //显示所有队伍的代码
            text += teams.map(team=>team.name).join(`\n`);
            seal.replyToSender(ctx, msg, `${text}\n学院为你们感到骄傲。`);
            return seal.ext.newCmdExecuteResult(true);
        }
        default:{
            if(!teams.find(team=>team.name===msgget)){
                seal.replyToSender(ctx, msg, `${msgget}?不存在这个队伍。`);
                return seal.ext.newCmdExecuteResult(true);
            }else{
                let msgTeam=teams.find(team=>team.name===msgget)
                let text=`知己知彼 百战百胜。\n${msgTeam.name}队伍队员如下：`
                text+=msgTeam.members.map(member=>member.name).join(`\n`);
                seal.replyToSender(ctx, msg, text);
                return seal.ext.newCmdExecuteResult(true);
            }
            //队伍名判定
        }
    }
};
const shop = seal.ext.newCmdItemInfo();
shop.name = '商店列表'; // 指令名字，可用中文
shop.help = '显示商店列表';
shop.solve = (ctx, msg, cmdArgs) => {
    seal.replyToSender(ctx, msg, `完成任务是为了学分！\n学分（5积分）\n使用【.购买/兑换】指令可以获取学分。`);
    return seal.ext.newCmdExecuteResult(true);
};
// 将命令注册到扩展中

const score = seal.ext.newCmdItemInfo();
score.name = '积分'; // 指令名字，可用中文
score.help = '玩家使用时查看当前积分，管理员使用且加数量时为玩家录入积分';
score.allowDelegate = true;
score.disabledInPrivate = true;
score.solve = (ctx, msg, cmdArgs) => {
    ctx.delegateText = "";
    let val = cmdArgs.getArgN(1);
    let playerId=获取用户标识(ctx);
    let playerName=获取用户名称(ctx);
    let groupId=ctx.group.groupId;
    if(!val){
        let score = 获取用户积分(ctx);
        seal.replyToSender(ctx, msg, `${playerName}的积分为${score[0]}。能及格吗？`);
        return seal.ext.newCmdExecuteResult(true);
    }
    let power = ctx.privilegeLevel;//获取权限数值
    if(power>=50){//判定是否为管理员
        let studentIDs=cmdArgs.at.map((item)=>item.userId);
        if(studentIDs.length===0){
            seal.replyToSender(ctx, msg, `请@需要设置积分的同学。`);
            return seal.ext.newCmdExecuteResult(true);
        }
        studentIDs.forEach(studentID => {
            let chgval=parseInt(val);
            let playerctx=获取其他用户上下文(ctx,groupId,studentID);
            let score=获取用户积分(playerctx);
            if(chgval>=0){
                let newscore=chgval+score[0];
                seal.vars.intSet(playerctx,`$m阿灵积分`,newscore);
                let studentName=playerctx.player?.name||`同学`;
                seal.replyToSender(ctx, msg, `看来${studentName}确实理解了这门课程。\n当前积分为${score[0]}+${chgval}=${newscore}`);
                scoreList(studentID,newscore,groupId,studentName);
            }else{
                 let newscore=chgval+score[0];
                seal.vars.intSet(playerctx,`$m阿灵积分`,newscore);
                let studentName=playerctx.player?.name||`同学`;
                seal.replyToSender(ctx, msg, `${studentName},下次不要再违反校规了\n当前积分为${score[0]}${chgval}=${newscore}`);
                scoreList(studentID,newscore,groupId,studentName);

            }        });
       return seal.ext.newCmdExecuteResult(true);
    }else{
        seal.replyToSender(ctx, msg, `你没有操作权限，同学。`);
        return seal.ext.newCmdExecuteResult(true);
    }
};


const scoreListCmd = seal.ext.newCmdItemInfo();
scoreListCmd.name = '排行榜'; // 指令名字，可用中文
scoreListCmd.help = '.排行榜=查看自己当前排名。.排行榜 总榜=查看前十名和自己当前排名。';
scoreListCmd.solve = (ctx, msg, cmdArgs) => {
    let alllist=cmdArgs.getArgN(1);
    let groupId=ctx.group.groupId;
    let playerName=获取用户名称(ctx);
    if(!alllist){
        let scoreList = JSON.parse(ext.storageGet(`${groupId}_scoreList`) || '[]');
        let playerId=获取用户标识(ctx);
        let scoreIndex = scoreList.findIndex(player=>player.id===playerId);
        if(scoreIndex===-1){
            seal.replyToSender(ctx, msg, `${playerName}当前还没有积分，排行榜上没有你的名字，继续努力吧。`);
            return seal.ext.newCmdExecuteResult(true);
        }
        if(scoreIndex>0){
            let onscore=scoreList[scoreIndex-1].score;
            let myscore=获取用户积分(ctx);
            seal.replyToSender(ctx, msg, `${playerName}的当前排名为第${scoreIndex+1}名\n距离上一名分数差距为${onscore-myscore[0]}`);
        }
        if(scoreIndex===0){
            seal.replyToSender(ctx, msg, `${playerName}的当前排名为第${scoreIndex+1}名。请继续保持。`);
        }
        return seal.ext.newCmdExecuteResult(true);


    //如果没有输入总榜，只显示自己的排名
    }
    if(alllist===`总榜`){
        let scoreList = JSON.parse(ext.storageGet(`${groupId}_scoreList`) || '[]');
        let text =`当前排行榜前十名为：\n`
        for (let i = 0; i <Math.min(10,scoreList.length); i++) {
            text+= `NO.${i+1} ${scoreList[i].name} 积分${scoreList[i].score}\n`;
        }
    seal.replyToSender(ctx, msg, text);
    return seal.ext.newCmdExecuteResult(true);
    }
    seal.replyToSender(ctx, msg, `.排行榜或.排行榜 总榜。这样才对，你是不是用错了？`);
    return seal.ext.newCmdExecuteResult(true);
};


const buyshop = seal.ext.newCmdItemInfo();
buyshop.name='购买/兑换';
buyshop.help='.购买 学分';
buyshop.solve=(ctx,msg,cmdArgs)=>{
    let val = cmdArgs.getArgN(1);
    let groupId=ctx.group.groupId;
    let num = parseInt (cmdArgs.getArgN(2))||1;
    let playerName=获取用户名称(ctx);
    let playerId=获取用户标识(ctx);
    let scoreArray=获取用户积分(ctx);
    let score=scoreArray[0]||0;
    if (val===`学分`) {
        if(score>=num*5){
            let scorenew = score-num*5;
            seal.vars.intSet(ctx,`$m阿灵积分`,scorenew);
            seal.vars.intSet(ctx,`$m学分`,num);
            let studyScoreArray=seal.vars.intGet(ctx,`$m学分`);
            let studyScore=studyScoreArray[0]||0;
            scoreList(playerId,scorenew,groupId,playerName);
            seal.replyToSender(ctx, msg, `永夜公会的基础任务的确适合历练。\n${playerName}当前学分增加了${studyScore}分，当前积分为${scorenew}`);
            return seal.ext.newCmdExecuteResult(true);
        }else{
            seal.replyToSender(ctx, msg, `当前积分为不足${num*5}`);
            return seal.ext.newCmdExecuteResult(true);
        }
    }else{
        seal.replyToSender(ctx, msg, `购买的物品不在商店中。`);
            return seal.ext.newCmdExecuteResult(true);
    }

};

const studyScore = seal.ext.newCmdItemInfo();
studyScore.name = '背包'; // 指令名字，可用中文
studyScore.help = '.背包=查看当前学分';
studyScore.solve = (ctx, msg, cmdArgs) => {
    let studyScoreArray=seal.vars.intGet(ctx,`$m学分`);
    let studyScore=studyScoreArray[0]||0;
    seal.replyToSender(ctx, msg, `当前学分为${studyScore}分。`);
    return seal.ext.newCmdExecuteResult(true);

};

// 测试艾特指令
const testTeam = seal.ext.newCmdItemInfo();
testTeam.name = 'te';
testTeam.help = '测试team命令';
testTeam.allowDelegate = true;
testTeam.disabledInPrivate = true;
testTeam.solve = (ctx, msg, cmdArgs) => {
    ctx.delegateText = "";
    let val=cmdArgs.getArgN(1);
    let atList = cmdArgs.at.filter((item) => item.userId !== ctx.endPoint.userId).map((item) => item.userId);
    seal.replyToSender(ctx, msg, `${val} TEAM解析: ${atList.join(', ')}`);
    return seal.ext.newCmdExecuteResult(true);
};
ext.cmdMap['te'] = testTeam;


// 将命令注册到扩展中
ext.cmdMap['背包'] = studyScore;
ext.cmdMap['学分'] = studyScore;

ext.cmdMap['排行榜'] = scoreListCmd;
ext.cmdMap['购买'] = buyshop;


ext.cmdMap['积分'] = score;


ext.cmdMap['商店列表'] = shop;
ext.cmdMap['队伍信息'] = infoTeam;
ext.cmdMap['退出队伍'] = exitTeam;
ext.cmdMap['创建队伍'] = createTeam;
ext.cmdMap['绑定队伍'] = joinTeam;
ext.cmdMap['加入队伍'] = joinTeam;


}