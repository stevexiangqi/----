const CH5_STORY = {
    intro: [
        { speaker: '劉邦（帥）', text: '「韓元帥，我軍有戰車跟投石車兩大利器，如和敵軍正面交手必無往而不利。但如敵人躲在斜角，不與我軍正面交鋒，該如何是好？」' },
        { speaker: '韓信（帥）', text: '「主公請放心！我跟蕭丞相早就秘密訓練了一支『輕騎兵（馬）』，專門走斜角路線！」' },
        { speaker: '主角', text: '「哇，騎兵登場了！馬是怎樣移動的呢？」' },
        { speaker: '系統教學', text: '【車、炮、馬大不同】看左邊的戰車跟投石車一直直線衝鋒卻全都打空！唯有「馬」專走【日字（先直走一格、再斜跳一格）】，專抓斜角的敵人！' },
        { speaker: '系統教學', text: '【訓練 1／4：日字奇襲】請操作右邊的「輕騎(馬)」走日字 1 步，踏破斜對角的楚哨吧！' }
    ],
    q1Done: [
        { speaker: '劉邦（帥）', text: '「妙！戰車和投石車打不到的斜角死角，騎兵一跳就抓到了！」' },
        { speaker: '系統教學', text: '【訓練 2／4：八面威風】「馬」在空曠的地方最多可以往八個方向跳日字。請連續走「2 步日字」繞過去，抓出遠方的楚軍傳令兵！' }
    ],
    q2Done: [
        { speaker: '劉邦（帥）', text: '「騎兵這麼靈活，不就天下無敵了嗎？」' },
        { speaker: '韓信（帥）', text: '「非也！主公你看，騎兵們也有弱點，最怕『絆馬索』——只要上下左右緊貼著一顆棋子，馬腿被絆住就沒辦法往那個方向走！」' },
        { speaker: '系統教學', text: '【訓練 3／4：絆馬腳】看！騎兵「正上方」沒東西擋路，可以馬上跳上去；但「正下方」有絆馬索卡住馬腿，要先繞路才能跳下去！請清光這 4 座哨站！' }
    ],
    q3Done: [
        { speaker: '劉邦（帥）', text: '「原來如此！正下方被絆住馬腿就要繞路。那如果是在斜角旁邊有石頭呢？」' },
        { speaker: '韓信（帥）', text: '「騎兵是先往上下左右邁步、再斜跳，所以【斜角一格】有東西完全不會絆到馬腿！只有【上下左右】緊貼一格才會被擋住！」' },
        { speaker: '系統教學', text: '【訓練 4／4：斜角不絆腿】騎兵的左上、右上斜角都有木樁，但正前方暢通無阻！請直接往前跳日字，抓出前方的兩名軍師！' }
    ],
    complete: [
        { speaker: '主角', text: '「太棒了！『馬』走日字，而且只有緊貼上下左右才會被絆馬腳，斜角完全沒影響！七種棋子的走法我都學會啦！」' },
        { speaker: '劉邦（帥）', text: '「哈哈！韓元帥，張司徒，傳我號令！全軍集合！最終決戰時刻到了！」' },
        { speaker: '系統提示', text: '🏆 恭喜完成全部【基礎教學關卡】！即將進入第六關・終局之戰！' }
    ]
};

let ch5Step = 0;
let ch5DemoTimer = null;

// 清除訓練 1 的戰車/投石車演示動畫計時器
function stopCh5Demo() {
    if (ch5DemoTimer) {
        clearInterval(ch5DemoTimer);
        ch5DemoTimer = null;
    }
    document.querySelectorAll('.miss-fx').forEach(el => el.remove());
}

// 啟動訓練 1：戰車與投石車不斷直橫線攻擊卻全數打空的對比演示
function startCh5DemoAnim() {
    stopCh5Demo();
    let tick = 0;
    ch5DemoTimer = setInterval(() => {
        if (state !== 'MOVE_HORSE' || ch5Step !== 1) {
            stopCh5Demo();
            return;
        }
        const rook = pieces.find(p => p.id === 'd_rook');
        const can = pieces.find(p => p.id === 'd_can');
        if (!rook || !can) return;

        // 4 拍循環：戰車直衝 -> 戰車橫移 -> 投石車直瞄 -> 投石車橫瞄（全部與斜角楚哨擦身而過）
        const phase = tick % 4;
        let missX = 1, missY = 5;
        if (phase === 0) { rook.x = 1; rook.y = 5; can.x = 2; can.y = 7; missX = 1; missY = 5; }
        else if (phase === 1) { rook.x = 3; rook.y = 7; can.x = 2; can.y = 7; missX = 3; missY = 7; }
        else if (phase === 2) { rook.x = 1; rook.y = 7; can.x = 2; can.y = 5; missX = 2; missY = 5; }
        else { rook.x = 1; rook.y = 7; can.x = 3; can.y = 7; missX = 3; missY = 7; }

        renderPieces();

        // 在打空位置顯示「💨打空」小提示
        document.querySelectorAll('.miss-fx').forEach(el => el.remove());
        const fx = document.createElement('div');
        fx.className = 'miss-fx';
        fx.innerText = '💨打空';
        fx.style.cssText = `position:absolute; left:${OFF + missX * CELL}px; top:${OFF + missY * CELL - 24}px; transform:translateX(-50%); background:rgba(0,0,0,0.75); color:#ff7675; font-size:0.62rem; padding:1px 4px; border-radius:4px; pointer-events:none; z-index:35; white-space:nowrap;`;
        gridLayer.appendChild(fx);

        tick++;
    }, 1100);
}

function startChapter5() {
    stopCh5Demo();
    const pImg = document.getElementById('prologue-img');
    const mTitle = document.getElementById('main-game-title');
    if (pImg) pImg.style.display = 'none';
    if (mTitle) mTitle.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    ov.style.background = '#000';
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('blackout-text').innerHTML = '第五關：神出鬼沒・輕騎奇兵<br><span style="color:#f1c40f;">韓信</span>與<span style="color:#1dd1a1;">蕭何</span>練成精銳騎兵，專破斜角陣型！';
    ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

    setTimeout(() => {
        ch5Step = 1;
        pieces = [
            // 左側對照組：戰車與投石車不斷直橫線移動，卻永遠打不到斜對角 (3,5) 的楚哨
            { id: 'd_rook', type: 'obstacle', side: 'obstacle', avatar: '🛞', char: '車', name: '戰車(盲)', x: 1, y: 7 },
            { id: 'd_can', type: 'obstacle', side: 'obstacle', avatar: '💣', char: '炮', name: '投石(盲)', x: 2, y: 7 },
            { id: 'd_en', type: 'obstacle', side: 'obstacle', avatar: '🛡️', char: '卒', name: '斜角敵', x: 3, y: 5 },

            // 右側實戰組：輕騎兵(馬)走日字 1 步奇襲 (6,7) -> (7,5)
            { id: 'horse', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '輕騎(1步)', x: 6, y: 7 },
            { id: 't1', type: 'pawn', side: 'black', avatar: '⛺', char: '卒', name: '楚哨', x: 7, y: 5 }
        ];
        renderPieces(); ov.style.opacity = '0';
        setTimeout(() => {
            ov.style.display = 'none';
            document.getElementById('chapter-title').innerText = '第五關（訓練 1/4）：專破斜角盲區';
            document.getElementById('quest-hint').innerText = '訓練 1：看左側車與炮直橫線全打空！操控右側「輕騎(馬)」走日字 1 步踏破楚哨！';
            startCh5DemoAnim();
            playDialogue(CH5_STORY.intro, () => {
                state = 'MOVE_HORSE';
                selectedPiece = pieces.find(p => p.id === 'horse');
                renderPieces();
            });
        }, 1000);
    }, 1800);
}

function handleHorseMove(x, y) {
    const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
    selectedPiece.x = x; selectedPiece.y = y;
    if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
    renderPieces();

    if (ch5Step === 1 && enemy) {
        stopCh5Demo();
        ch5Step = 2; selectedPiece = null;
        // 訓練 2：起點 (7,5)，目標 (4,2)，精準 2 步可達
        pieces = [
            { id: 'horse', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '輕騎', x: 7, y: 5 },
            { id: 't2', type: 'pawn', side: 'black', avatar: '🚩', char: '卒', name: '傳令兵', x: 4, y: 2 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第五關（訓練 2/4）：八面威風';
        document.getElementById('quest-hint').innerText = '訓練 2：連續走 2 步日字迂迴包抄，吃掉遠方的楚軍傳令兵！';
        playDialogue(CH5_STORY.q1Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch5Step === 2 && enemy) {
        ch5Step = 3; selectedPiece = null;
        // 訓練 3：輕騎兵在 (4,4)，正下方 (4,5) 有絆馬索；上方 (3,2)(5,2) 可馬上跳到，下方 (3,6)(5,6) 則被絆馬腿需繞路！
        pieces = [
            { id: 'horse', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '輕騎', x: 4, y: 4 },
            { id: 'leg_down', type: 'obstacle', side: 'obstacle', avatar: '🪵', char: '樁', name: '絆馬索', x: 4, y: 5 },
            { id: 'up_left', type: 'pawn', side: 'black', avatar: '🗼', char: '哨', name: '上左哨', x: 3, y: 2 },
            { id: 'up_right', type: 'pawn', side: 'black', avatar: '🗼', char: '哨', name: '上右哨', x: 5, y: 2 },
            { id: 'dn_left', type: 'pawn', side: 'black', avatar: '⛺', char: '哨', name: '下左哨', x: 3, y: 6 },
            { id: 'dn_right', type: 'pawn', side: 'black', avatar: '⛺', char: '哨', name: '下右哨', x: 5, y: 6 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第五關（訓練 3/4）：上下絆馬對比（消滅 4 哨）';
        document.getElementById('quest-hint').innerText = '訓練 3：上方無阻礙可「馬上」跳吃，下方有絆馬索需繞路！請清光全部 4 座哨站！';
        playDialogue(CH5_STORY.q2Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch5Step === 3) {
        const leftTargets = pieces.filter(p => p.side === 'black');
        if (leftTargets.length > 0) {
            if (enemy) {
                document.getElementById('dialogue-text').innerText = `⚔️ 拔除一座哨站！場上還剩 ${leftTargets.length} 座哨站（注意下方被絆馬索擋住，需從側翼繞路切入）！`;
            }
            return;
        }
        // 4 座哨站全清，進入訓練 4！
        ch5Step = 4; selectedPiece = null;
        // 訓練 4：輕騎在 (4,6)，斜角一格 (3,5) 與 (5,5) 都有絆馬索，但正前方 (4,5) 暢通，可直接跳吃 (3,4) 和 (5,4)！
        pieces = [
            { id: 'horse', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '輕騎', x: 4, y: 6 },
            { id: 'diag_l', type: 'obstacle', side: 'obstacle', avatar: '🪵', char: '樁', name: '斜角樁', x: 3, y: 5 },
            { id: 'diag_r', type: 'obstacle', side: 'obstacle', avatar: '🪵', char: '樁', name: '斜角樁', x: 5, y: 5 },
            { id: 't4_l', type: 'pawn', side: 'black', avatar: '📜', char: '卒', name: '左軍師', x: 3, y: 4 },
            { id: 't4_r', type: 'pawn', side: 'black', avatar: '📜', char: '卒', name: '右軍師', x: 5, y: 4 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第五關（訓練 4/4）：斜角不絆腿';
        document.getElementById('quest-hint').innerText = '訓練 4：斜線一格的絆馬索完全無效！直接起跳吃掉前方的兩名楚軍軍師！';
        playDialogue(CH5_STORY.q3Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch5Step === 4) {
        const leftAdvisors = pieces.filter(p => p.side === 'black');
        if (leftAdvisors.length > 0) {
            if (enemy) {
                document.getElementById('dialogue-text').innerText = '🔥 漂亮！斜角一格果然不絆馬腿！繼續跳日字拿下另一名軍師！';
            }
            return;
        }
        selectedPiece = null; state = 'DONE'; renderPieces();
        document.getElementById('quest-hint').innerText = '🏆 全數通關！你已掌握所有中國象棋棋子走法！';
        playDialogue(CH5_STORY.complete, startChapter6);
    }
}
