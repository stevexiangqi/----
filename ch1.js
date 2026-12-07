let advStep = 1, eleStep = 1;

// 電腦大螢幕自動最大化貼齊視窗高度（移除舊版 1.35 上限限制，讓畫面真正放大）
function fitGameToScreen() {
    const container = document.getElementById('game-container');
    if (!container) return;
    if (window.innerWidth >= 768) {
        const scaleX = (window.innerWidth * 0.96) / 600;
        const scaleY = (window.innerHeight * 0.97) / 850;
        const scale = Math.min(scaleX, scaleY);
        container.style.transform = `scale(${scale.toFixed(3)})`;
    } else {
        container.style.transform = 'none';
    }
}
window.addEventListener('resize', fitGameToScreen);
window.addEventListener('load', fitGameToScreen);

// 強制確保使用新版圖書館穿越劇本（保留你剛修改的最新對白）
const NEW_CH1_STORY = {
    libraryPrologue: [
        { speaker: '（旁白）', text: '週末的午後，你在圖書館的角落發現了一本發著微光的古書——《楚漢棋談》……' },
        { speaker: '主角（現代）', text: '「咦？這本《楚漢棋談》好特別啊，封面還畫著棋盤呢！打開來看看裡面寫什麼……」' },
        { speaker: '（旁白）', text: '書頁剛一翻開，一道藍白色的青煙「咻——」地從書裡飄了出來，化作一位身穿戰甲的將軍！' },
        { speaker: '韓信（兵仙）', text: '「兵仙韓信，一生無敵，後繼無人；立此方寸，藏我本領，覓有緣人……」' },
        { speaker: '主角（現代）', text: '「哇啊啊啊——！書裡飄出人影了！等一下，怎麼有一股吸力把我往書裡吸進去啦——！」' }
    ],
    intro: [
        { speaker: '（旁白）', text: '一陣天旋地轉後，你「砰」一聲跌進了一座古代大帳篷裡，發現自己竟然穿上了小盔甲！' },
        { speaker: '主角', text: '「哎喲！這裡是哪裡呀？前面那個戴著金色皇冠、正在原地轉圈圈的大叔是誰？」' },
        { speaker: '劉邦（帥）', text: '「完蛋了完蛋了！項羽已擺下鴻門宴，聽說外面埋伏了好多人！張良！蕭何！你們到底躲去哪裡了？難道藏在衣櫃裡面嗎？」' },
        { speaker: '主角', text: '「哈哈，這麼大的人怎麼可能躲在衣櫃裡！不過既然大叔這麼緊張，我就幫他走過去打開衣櫃看看吧！」' },
        { speaker: '系統教學', text: '【帥的走法】「帥（劉邦）」只能在九宮（有打叉的格子）裡，沿直線「上下左右」走一格。請幫劉邦走過去打開兩個大衣櫃！' }
    ],
    kingInnerThought: [
        { speaker: '劉邦（心聲）', text: '「奇怪，衣櫃裡只有衣服，張良和蕭何都不在！再等下去也不是辦法，我決定自己走出去帳篷外找人！」' }
    ],
    kingOutsideWarn: [
        { speaker: '主角', text: '「大叔快停下！外面有埋伏，千萬不要走出帳篷啊——！」' },
        { speaker: '⚠️ 緊急警告', text: '「嗖——！」一支冷箭擦著劉邦的衣角釘在地上，嚇得劉邦趕緊退回帳篷裡！' },
        { speaker: '主角', text: '「好險好險！我明白了，原來『帥』只能待在九宮裡面走直、橫線一格，一踏出去就會有危險！」' }
    ],
    advisorsIntro: [
        { speaker: '張良（仕）', text: '「主公別怕！我們剛才在外面巡邏，發現有黑衣刺客溜進帳篷裡了！」' },
        { speaker: '蕭何（仕）', text: '「放心，有我們兩位軍師在！我們專門在九宮裡走『斜線』保護主公！」' },
        { speaker: '系統教學', text: '【士的練習 1／2】「士（仕）」只能在九宮裡走【斜線】一格。請操作張良或蕭何，走斜線抓出中間的刺客！' }
    ],
    advisorQ1Done: [
        { speaker: '蕭何（仕）', text: '「小心！左上角又有一名刺客溜進來了！」' },
        { speaker: '系統教學', text: '【士的練習 2／2】請用九宮中間的軍師，再走一步【斜線】抓出左上角的刺客！' }
    ],
    advisorKillSuccess: [
        { speaker: '張良（仕）', text: '「太好了，兩名刺客都被我們趕跑了！」' },
        { speaker: '主角', text: '「好厲害！我學會了：『士』走斜線，兩個人一起守在九宮裡好安全！」' },
        { speaker: '（旁白）', text: '帳篷裡剛安全下來，帳篷外面突然傳來「噠噠噠」的馬蹄聲與大斧頭揮舞的聲音——' }
    ],
    elephantsIntro: [
        { speaker: '夏侯嬰（相）', text: '「報告主公！我們在帳篷外發現大批楚軍刺客和偵察兵！」' },
        { speaker: '樊噲（相）', text: '「交給俺！俺跟夏侯將軍專走大大的【田】字巡邏，而且絕對不會跨過楚河！」' },
        { speaker: '系統教學', text: '【相的練習 1／2】「相」走【田】字（往斜角一次走兩格）且【不過河】。請先操作右邊的「樊噲」走田字趕跑右邊的偵察兵！' }
    ],
    elephantQ1Done: [
        { speaker: '夏侯嬰（相）', text: '「糟糕！左邊也有一名刺客，可是左邊剛好被糧草箱『塞住象眼』，沒辦法直接跳過去！」' },
        { speaker: '系統教學', text: '【相的練習 2／2：避開塞象眼】田字正中間有東西擋住（塞象眼）就不能飛過去！請操作「夏侯嬰」先往右上方走田字繞路，再從上面飛過去抓刺客！' }
    ],
    stage1Complete: [
        { speaker: '劉邦（帥）', text: '「哈哈！有張良、蕭何在裡面保護，又有樊噲、夏侯嬰在外面巡邏，這下我不怕啦！」' },
        { speaker: '主角', text: '「太棒了！我已經學會『帥、士、相』三種棋子的走法了！接下來還會遇到誰呢？」' },
        { speaker: '系統提示', text: '🎉 第一關完成！接下來要去看威風凜凜的「西楚霸王・項羽」囉！' }
    ]
};
function startChapter1() {
    if (typeof STORY !== 'undefined') Object.assign(STORY, NEW_CH1_STORY);

    const pImg = document.getElementById('prologue-img');
    const tGrp = document.getElementById('title-group');
    const sBtn = document.getElementById('start-btn');
    const ov = document.getElementById('blackout-overlay');

    if (pImg) pImg.style.display = 'none';
    if (tGrp) tGrp.style.display = 'none';
    if (sBtn) sBtn.style.display = 'none';

    ov.style.opacity = '0';
    ov.style.display = 'none';

    // 序章初開時畫面保持全黑，直到對話框提到韓信靈魂飄出才現身
    boardWrapper.style.opacity = '1';
    pieces = [];
    renderPieces();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    gridLayer.innerHTML = `
        <div id="soul-scene" style="width:100%; height:100%; background:#000; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:16px; text-align:center; transition: background 1s;">
            <img id="soul-img" src="hanxin_soul.png" alt="兵仙韓信之魂" style="max-width:78%; max-height:72%; opacity:0; transform:translateY(16px) scale(0.92); transition: all 1.1s ease-out; filter: drop-shadow(0 0 22px rgba(112, 161, 255, 0.85)); object-fit:contain;">
            <div id="soul-caption" style="color:#70a1ff; font-size:0.95rem; font-weight:bold; margin-top:10px; letter-spacing:1.5px; opacity:0; transition: opacity 1s;">✨ 兵仙韓信之魂現身！</div>
        </div>
    `;

    document.getElementById('chapter-title').innerText = '序章：圖書館奇遇・神秘古書';
    document.getElementById('quest-hint').innerText = '👇 請點擊下方對話框，繼續故事！';

    kingMoves = 0;
    kingThoughtShown = false;

    playDialogue(NEW_CH1_STORY.libraryPrologue, () => {
        ov.style.background = '#000';
        ov.style.padding = '30px';
        ov.style.justifyContent = 'center';
        const txt = document.getElementById('blackout-text');
        txt.style.height = 'auto';
        txt.innerHTML = `
            <span style="color:#e5b869; font-size:1.15rem; font-weight:bold; text-shadow:0 0 12px rgba(112,161,255,0.7);">✨ 穿越時空・鴻門宴前夕</span><br><br>
            <span style="color:#f0e6d2; font-size:1.05rem; line-height:1.9;">
                「砰！」你跌進了一座古代大帳篷裡，<br>
                看見一個男人正急得團團轉……
            </span>
        `;
        ov.style.display = 'flex';
        setTimeout(() => { ov.style.opacity = '1'; }, 50);

        setTimeout(() => {
            drawBoard(); initCells();
            pieces = [
                { id: 'liu', type: 'king', side: 'red', avatar: '👑', char: '帥', name: '劉邦', x: 4, y: 9 },
                { id: 'cup1', type: 'pawn', side: 'black', avatar: '🚪', char: '櫃', name: '大衣櫃', x: 3, y: 8 },
                { id: 'cup2', type: 'pawn', side: 'black', avatar: '🚪', char: '櫃', name: '大衣櫃', x: 5, y: 8 }
            ];
            renderPieces();

            ov.style.opacity = '0';
            setTimeout(() => {
                ov.style.display = 'none';
                playDialogue(NEW_CH1_STORY.intro, () => {
                    state = 'MOVE_KING'; selectedPiece = pieces[0]; renderPieces();
                    document.getElementById('chapter-title').innerText = '第一關（上）：鴻門宴・帳內找人';
                    document.getElementById('quest-hint').innerText = '任務：幫「劉邦(帥)」走直線打開兩個大衣櫃找人，再試著走出帳外！';
                });
            }, 900);
        }, 2000);
    });
}

function triggerArrowWarning(tx, ty) {
    state = 'WARN';
    if (typeof playWarnSound === 'function') playWarnSound();

    const arrow = document.createElement('div');
    arrow.className = 'arrow'; arrow.innerText = '🏹';
    arrow.style.left = (OFF + tx * CELL) + 'px'; arrow.style.top = (OFF + ty * CELL) + 'px';
    gridLayer.appendChild(arrow);
    boardWrapper.classList.add('shake'); setTimeout(() => boardWrapper.classList.remove('shake'), 500);

    playDialogue(NEW_CH1_STORY.kingOutsideWarn, () => {
        const ov = document.getElementById('blackout-overlay');
        const txt = document.getElementById('blackout-text');
        document.getElementById('start-btn').style.display = 'none';
        txt.style.height = 'auto';
        txt.innerHTML = '帳簾掀開，黑衣刺客溜進九宮格！<br><span style="color:#48dbfb;">張良</span>與<span style="color:#1dd1a1;">蕭何</span>及時趕到護駕！';
        ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

        setTimeout(() => {
            document.querySelectorAll('.arrow').forEach(a => a.remove());
            advStep = 1;
            pieces = [
                { id: 'liu', type: 'king', side: 'red', avatar: '👑', char: '帥', name: '劉邦', x: 4, y: 9 },
                { id: 'zhang', type: 'advisor', side: 'red', avatar: '🪭', char: '仕', name: '張良', x: 3, y: 9 },
                { id: 'xiao', type: 'advisor', side: 'red', avatar: '📜', char: '仕', name: '蕭何', x: 5, y: 9 },
                { id: 'assassin1', type: 'pawn', side: 'black', avatar: '🥷', char: '卒', name: '刺客', x: 4, y: 8 }
            ];
            renderPieces(); ov.style.opacity = '0';
            setTimeout(() => {
                ov.style.display = 'none';
                playDialogue(NEW_CH1_STORY.advisorsIntro, () => {
                    state = 'MOVE_ADVISOR'; selectedPiece = pieces[1]; renderPieces();
                    document.getElementById('chapter-title').innerText = '第一關（中・1/2）：軍師斜線抓刺客';
                    document.getElementById('quest-hint').innerText = '練習 1：操作「張良」或「蕭何」走斜線抓出九宮中央的刺客！';
                });
            }, 900);
        }, 1600);
    });
}

function handleAdvisorStep(x, y, enemy) {
    selectedPiece.x = x; selectedPiece.y = y;
    if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
    renderPieces();

    if (advStep === 1 && enemy) {
        advStep = 2;
        pieces.push({ id: 'assassin2', type: 'pawn', side: 'black', avatar: '🥷', char: '卒', name: '刺客', x: 3, y: 7 });
        renderPieces();
        document.getElementById('chapter-title').innerText = '第一關（中・2/2）：再抓一名刺客';
        document.getElementById('quest-hint').innerText = '練習 2：操作九宮中心的軍師，再走一步斜線抓出左上角的刺客！';
        playDialogue(NEW_CH1_STORY.advisorQ1Done);
    } else if (advStep === 2 && enemy) {
        selectedPiece = null; renderPieces();
        playDialogue(NEW_CH1_STORY.advisorKillSuccess, spawnElephants);
    }
}

function spawnElephants() {
    eleStep = 1;
    pieces.push(
        { id: 'xiahou', type: 'elephant', side: 'red', avatar: '🐎', char: '相', name: '夏侯嬰', x: 2, y: 9 },
        { id: 'fankuai', type: 'elephant', side: 'red', avatar: '🪓', char: '相', name: '樊噲', x: 6, y: 9 },
        { id: 'cart', type: 'obstacle', side: 'obstacle', avatar: '📦', char: '阻', name: '糧草', x: 1, y: 8 },
        { id: 'scout1', type: 'pawn', side: 'black', avatar: '🥷', char: '卒', name: '偵察兵', x: 8, y: 7 }
    );
    renderPieces();
    playDialogue(NEW_CH1_STORY.elephantsIntro, () => {
        state = 'MOVE_ELEPHANT'; selectedPiece = pieces.find(p => p.id === 'fankuai'); renderPieces();
        document.getElementById('chapter-title').innerText = '第一關（下・1/2）：大營田字巡邏';
        document.getElementById('quest-hint').innerText = '練習 1：操作「樊噲」走田字（斜角走兩格）趕跑右邊的偵察兵！';
    });
}

function handleElephantStep(x, y, enemy) {
    selectedPiece.x = x; selectedPiece.y = y;
    if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
    renderPieces();

    if (eleStep === 1 && enemy) {
        eleStep = 2;
        pieces.push({ id: 'scout2', type: 'pawn', side: 'black', avatar: '🥷', char: '卒', name: '左翼刺客', x: 0, y: 7 });
        selectedPiece = pieces.find(p => p.id === 'xiahou');
        renderPieces();
        document.getElementById('chapter-title').innerText = '第一關（下・2/2）：避開塞象眼繞路';
        document.getElementById('quest-hint').innerText = '練習 2：左邊象眼被糧草擋住了！操作「夏侯嬰」往右上方走田字繞路，再抓出左邊刺客！';
        playDialogue(NEW_CH1_STORY.elephantQ1Done);
    } else if (eleStep === 2 && enemy) {
        selectedPiece = null; renderPieces();
        playDialogue(NEW_CH1_STORY.stage1Complete, startChapter2);
    }
}
