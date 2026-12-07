const CH6_STORY = {
    intro: [
        { speaker: '劉邦（帥）', text: '「項羽！今天就是我們分出高下的日子！」' },
        { speaker: '項羽（將）', text: '「哼！劉邦，別以為有韓信幫忙我就會怕你！」' },
        { speaker: '韓信（帥）', text: '「項羽，你我皆自信兵法天下無雙，為免傷及兩軍士兵，敢不敢在此方寸沙場一較高低？」' },
        { speaker: '項羽（將）', text: '「我項羽從未有不敢的事情！韓信你放馬過來」' },
        { speaker: '主角', text: '「韓元帥加油！」' },
        { speaker: '項羽（將）', text: '「楚軍謀士，隨我出擊迎戰！」' }
    ],
    afterClash: [
        { speaker: '（旁白）', text: '兩軍在垓下正式展開搏弈，你來我往，鬥得精彩！' },
        { speaker: '韓信（帥）', text: '「小兵仙，接下來交給你來指揮！記住：有些關卡要先走一步『捉』住目標，第二步再一舉拿下！」' },
        { speaker: '系統教學', text: '⚔️【終局大考驗・22 連戰】把學到的車、馬、炮、兵、士、相、帥全部派上用場，準備開始挑戰吧！' }
    ],
    complete: [
        { speaker: '項羽（將）', text: '「......輸了...英雄出少年！沒想到這位小軍師如此厲害，這場棋局我認輸！」' },
        { speaker: '劉邦（帥）', text: '「太棒了！我們贏啦！謝謝小軍師幫我漢家軍出主意！」' },
        { speaker: '韓信（帥）', text: '「小兵仙，你不單把我的兵法全部學會，更是青出於藍！現在，也該是回到原本世界的時間……」' },
        { speaker: '主角', text: '「謝謝師傅！我回家後一定會繼續勤練象棋的！」' }
    ]
};

const CH6_FACEOFF_PCS = [
    {id:'f1',tp:'king',sd:'black',av:'🐎',ch:'將',nm:'項羽',x:4,y:0},{id:'f2',tp:'advisor',sd:'black',av:'🛡️',ch:'士',nm:'楚衛',x:3,y:0},{id:'f3',tp:'advisor',sd:'black',av:'🛡️',ch:'士',nm:'楚衛',x:5,y:0},
    {id:'f4',tp:'rook',sd:'black',av:'🛞',ch:'車',nm:'楚車',x:1,y:1},{id:'f5',tp:'rook',sd:'black',av:'🛞',ch:'車',nm:'楚車',x:7,y:1},{id:'f6',tp:'horse',sd:'black',av:'🐎',ch:'馬',nm:'楚騎',x:2,y:2},{id:'f7',tp:'horse',sd:'black',av:'🐎',ch:'馬',nm:'楚騎',x:6,y:2},
    {id:'f8',tp:'pawn',sd:'black',av:'⚔️',ch:'卒',nm:'楚卒',x:2,y:3},{id:'f9',tp:'pawn',sd:'black',av:'⚔️',ch:'卒',nm:'楚卒',x:4,y:3},{id:'f10',tp:'pawn',sd:'black',av:'⚔️',ch:'卒',nm:'楚卒',x:6,y:3},
    {id:'r1',tp:'king',sd:'red',av:'👑',ch:'帥',nm:'劉邦',x:4,y:9},{id:'r2',tp:'advisor',sd:'red',av:'🪭',ch:'仕',nm:'張良',x:3,y:9},{id:'r3',tp:'advisor',sd:'red',av:'📜',ch:'仕',nm:'蕭何',x:5,y:9},
    {id:'r4',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'韓信車',x:1,y:8},{id:'r5',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'霹靂炮',x:7,y:8},{id:'r6',tp:'horse',sd:'red',av:'🐎',ch:'馬',nm:'奇兵',x:2,y:7},{id:'r7',tp:'elephant',sd:'red',av:'🪓',ch:'相',nm:'樊噲',x:6,y:7},
    {id:'r8',tp:'pawn',sd:'red',av:'🔥',ch:'兵',nm:'漢兵',x:2,y:6},{id:'r9',tp:'pawn',sd:'red',av:'🔥',ch:'兵',nm:'漢兵',x:4,y:6},{id:'r10',tp:'pawn',sd:'red',av:'🔥',ch:'兵',nm:'漢兵',x:6,y:6}
];

const CH6_PUZZLES = [
    { title: '【車 1/4】長驅直入', hint: '用戰車直線衝鋒吃掉遠方楚兵', pcs: [{id:'p',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'戰車',x:4,y:8},{id:'e',tp:'pawn',sd:'black',av:'🛡️',ch:'卒',nm:'楚兵',x:4,y:1}] },
    { title: '【車 2/4】橫掃千軍', hint: '戰車橫向移動吃掉側翼敵軍', pcs: [{id:'p',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'戰車',x:1,y:4},{id:'e',tp:'pawn',sd:'black',av:'🚩',ch:'卒',nm:'旗手',x:7,y:4}] },
    { title: '【車 3/4】避開阻擋', hint: '左路有巨石阻擋，用右側戰車直取敵營', pcs: [{id:'p1',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'左車',x:2,y:7},{id:'o',tp:'obstacle',sd:'obs',av:'🪨',ch:'石',nm:'巨石',x:2,y:4},{id:'p2',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'右車',x:6,y:7},{id:'e',tp:'pawn',sd:'black',av:'⛺',ch:'卒',nm:'楚營',x:6,y:2}] },
    { title: '【車 4/4・進階捉吃】轉角捉將', hint: '先橫移戰車對齊敵將直線（捉），第二步直衝吃掉！', pcs: [{id:'p',tp:'rook',sd:'red',av:'🛞',ch:'車',nm:'戰車',x:1,y:6},{id:'e',tp:'pawn',sd:'black',av:'⚔️',ch:'卒',nm:'楚將',x:5,y:1}] },

    { title: '【馬 1/4】日字奇襲', hint: '輕騎走日字吃掉斜角楚兵', pcs: [{id:'p',tp:'horse',sd:'red',av:'🐎',ch:'馬',nm:'輕騎',x:4,y:6},{id:'e',tp:'pawn',sd:'black',av:'🛡️',ch:'卒',nm:'楚兵',x:5,y:4}] },
    { title: '【馬 2/4】避開絆馬腳', hint: '正前方馬腿被絆住，改往右側跳日字吃敵', pcs: [{id:'p',tp:'horse',sd:'red',av:'🐎',ch:'馬',nm:'輕騎',x:4,y:6},{id:'o',tp:'obstacle',sd:'obs',av:'🪵',ch:'樁',nm:'絆馬',x:4,y:5},{id:'e',tp:'pawn',sd:'black',av:'🏹',ch:'卒',nm:'弓兵',x:6,y:5}] },
    { title: '【馬 3/4】臥槽突擊', hint: '跳日字直插九宮旁側吃掉護衛', pcs: [{id:'p',tp:'horse',sd:'red',av:'🐎',ch:'馬',nm:'輕騎',x:2,y:4},{id:'e',tp:'pawn',sd:'black',av:'🥷',ch:'卒',nm:'護衛',x:3,y:2}] },
    { title: '【馬 4/4・進階捉吃】連環馬捉敵', hint: '先跳日字逼近敵軍側翼（捉），第二步再跳日字吃掉！', pcs: [{id:'p',tp:'horse',sd:'red',av:'🐎',ch:'馬',nm:'輕騎',x:2,y:7},{id:'e',tp:'pawn',sd:'black',av:'🗡️',ch:'卒',nm:'刺客',x:5,y:4}] },

    { title: '【炮 1/5】借敵為架', hint: '投石車隔著敵盾轟炸後方目標', pcs: [{id:'p',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'投石',x:4,y:8},{id:'o',tp:'obstacle',sd:'obs',av:'🛡️',ch:'盾',nm:'楚盾',x:4,y:5},{id:'e',tp:'pawn',sd:'black',av:'🗼',ch:'卒',nm:'箭塔',x:4,y:1}] },
    { title: '【炮 2/5】借兵打牛', hint: '隔著己方友軍橫向轟炸楚騎', pcs: [{id:'p',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'投石',x:1,y:5},{id:'o',tp:'obstacle',sd:'obs',av:'⚔️',ch:'兵',nm:'友軍',x:4,y:5},{id:'e',tp:'pawn',sd:'black',av:'🏇',ch:'卒',nm:'楚騎',x:7,y:5}] },
    { title: '【炮 3/5・連環借架】炮台不分敵我', hint: '先隔著「漢軍(友軍)」轟掉楚營，再隔著「楚軍(敵人)」連環轟掉楚將！', pcs: [{id:'p',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'投石',x:4,y:8},{id:'o1',tp:'obstacle',sd:'obs',av:'⚔️',ch:'兵',nm:'漢軍',x:4,y:6},{id:'e1',tp:'pawn',sd:'black',av:'⛺',ch:'營',nm:'楚營',x:4,y:4},{id:'o2',tp:'obstacle',sd:'obs',av:'🛡️',ch:'卒',nm:'楚軍',x:4,y:2},{id:'e2',tp:'pawn',sd:'black',av:'⚔️',ch:'將',nm:'楚將',x:4,y:0}] },
    { title: '【炮 4/5】選對炮台', hint: '左炮隔兩子打不到，用右炮單架轟敵', pcs: [{id:'p1',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'左炮',x:2,y:8},{id:'o1',tp:'obstacle',sd:'obs',av:'🪨',ch:'石',nm:'石一',x:2,y:6},{id:'o2',tp:'obstacle',sd:'obs',av:'🪨',ch:'石',nm:'石二',x:2,y:4},{id:'p2',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'右炮',x:6,y:8},{id:'o3',tp:'obstacle',sd:'obs',av:'🪨',ch:'石',nm:'單石',x:6,y:4},{id:'e',tp:'pawn',sd:'black',av:'⛺',ch:'卒',nm:'糧倉',x:6,y:1}] },
    { title: '【炮 5/5・進階捉吃】移炮捉架', hint: '先橫移投石車躲到巨石後方（捉），第二步隔石轟掉軍師！', pcs: [{id:'p',tp:'cannon',sd:'red',av:'💣',ch:'炮',nm:'投石',x:2,y:7},{id:'o',tp:'obstacle',sd:'obs',av:'🪨',ch:'石',nm:'巨石',x:5,y:4},{id:'e',tp:'pawn',sd:'black',av:'📜',ch:'卒',nm:'軍師',x:5,y:1}] },

    { title: '【兵 1/2】未過河前進', hint: '未過河的兵只能直走一步吃敵', pcs: [{id:'p',tp:'pawn',sd:'red',av:'⚔️',ch:'兵',nm:'步兵',x:4,y:6},{id:'e',tp:'pawn',sd:'black',av:'🛡️',ch:'卒',nm:'楚卒',x:4,y:5}] },
    { title: '【兵 2/2・進階捉吃】過河卒追捉', hint: '過河卒先橫移一步逼近（捉），第二步吃掉敵兵！', pcs: [{id:'p',tp:'pawn',sd:'red',av:'🔥',ch:'兵',nm:'過河卒',x:3,y:3},{id:'e',tp:'pawn',sd:'black',av:'🚩',ch:'卒',nm:'楚兵',x:5,y:3}] },

    { title: '【士 1/2】張良斜刺', hint: '九宮內走斜線吃掉潛入刺客', pcs: [{id:'p',tp:'advisor',sd:'red',av:'🪭',ch:'仕',nm:'張良',x:3,y:9},{id:'e',tp:'pawn',sd:'black',av:'🥷',ch:'卒',nm:'刺客',x:4,y:8}] },
    { title: '【士 2/2】蕭何護主', hint: '從九宮中心走斜線退敵', pcs: [{id:'p',tp:'advisor',sd:'red',av:'📜',ch:'仕',nm:'蕭何',x:4,y:8},{id:'e',tp:'pawn',sd:'black',av:'🗡️',ch:'卒',nm:'死士',x:5,y:7}] },

    { title: '【相 1/3】樊噲田字斬', hint: '走田字對角線（連走兩格斜線）吃掉過河斥候', pcs: [{id:'p',tp:'elephant',sd:'red',av:'🪓',ch:'相',nm:'樊噲',x:6,y:9},{id:'e',tp:'pawn',sd:'black',av:'🗡️',ch:'卒',nm:'斥候',x:8,y:7}] },
    { title: '【相 2/3】避開塞象眼', hint: '左路塞象眼，往右走田字退敵', pcs: [{id:'p',tp:'elephant',sd:'red',av:'🐎',ch:'相',nm:'夏侯嬰',x:4,y:7},{id:'o',tp:'obstacle',sd:'obs',av:'📦',ch:'阻',nm:'糧草',x:3,y:6},{id:'e',tp:'pawn',sd:'black',av:'🛡️',ch:'卒',nm:'楚兵',x:6,y:5}] },
    { title: '【相 3/3・進階繞路】飛象迂迴破敵', hint: '左路象眼被糧草堵死！先往右上方走田字繞路上行，再俯衝吃掉左翼刺客！', pcs: [{id:'p',tp:'elephant',sd:'red',av:'🐎',ch:'相',nm:'夏侯嬰',x:2,y:9},{id:'o',tp:'obstacle',sd:'obs',av:'📦',ch:'阻',nm:'糧草',x:1,y:8},{id:'e',tp:'pawn',sd:'black',av:'🥷',ch:'卒',nm:'左刺客',x:0,y:7}] },

    { title: '【帥 1/2】御駕親征', hint: '九宮內走直線吃掉逼近的敵卒', pcs: [{id:'p',tp:'king',sd:'red',av:'👑',ch:'帥',nm:'劉邦',x:4,y:9},{id:'e',tp:'pawn',sd:'black',av:'⚔️',ch:'卒',nm:'先鋒',x:4,y:8}] },
    { title: '【帥 2/2】九宮定鼎', hint: '劉邦橫移一格親手拿下最後敵將！', pcs: [{id:'p',tp:'king',sd:'red',av:'👑',ch:'帥',nm:'劉邦',x:4,y:8},{id:'e',tp:'king',sd:'black',av:'🐎',ch:'將',nm:'項羽',x:5,y:8}] }
];