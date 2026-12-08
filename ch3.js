const CH3_STORY = {
    intro: [
        { speaker: '劉邦（帥）', text: '「韓元帥！我漢家子弟雖裝備精良，但同時因太厚重而行動較緩，有何妙計突襲？」' },
        { speaker: '韓信（帥）', text: '「主公放心！我請工匠連夜打造了『戰車』，只要前面沒有東西擋路，就能像閃電一樣一直線衝到底！」' },
        { speaker: '主角', text: '「哇！真的有這麼快嗎？！」' },
        { speaker: '系統教學', text: '【速度大比拚】看棋盤上：左邊「步兵」跟右邊「戰車」離目標一樣遠。先點一下左邊的「步兵」，再點右邊的「戰車」感受一下速度差別吧！' }
    ],
    q1Done: [
        { speaker: '劉邦（帥）', text: '「步兵要走七次的距離，戰車竟然『咻』一聲就過去了！」' },
        { speaker: '系統教學', text: '【練習 2／3：轉彎衝鋒】「車」只能走直橫線、不能斜走！遇到不在同一條線上的目標，要分兩步走（先直走對齊，再橫著衝過去）。請抓出左上方的楚軍糧官！' }
    ],
    q2Done: [
        { speaker: '劉邦（帥）', text: '「妙！戰車直來直往，跑得又快又遠！」' },
        { speaker: '系統教學', text: '【練習 3／3：不能跳過棋子】注意！「車」雖然跑得遠，但「不能跳過任何棋子」。正前方有自己人擋路，請從右邊空路繞過去吧！' }
    ],
    complete: [
        { speaker: '主角', text: '「我學會啦！『車』可以走直線飛好遠，不過不能斜走，也不能跳過擋路的棋子，好像有個弱點！」' },
        { speaker: '韓信（帥）', text: '「說得沒錯！戰車遇到石頭擋路就過不去了…來人…快請張司徒一起來想個好辦法！」' },
        { speaker: '系統提示', text: '🎉 恭喜完成【第三關：戰車奇襲】！接下來去看看張良發明的「投石車」吧！' }
    ]
};

let ch3Step = 0;

function startChapter3() {
    const pImg = document.getElementById('prologue-img');
    const mTitle = document.getElementById('main-game-title');
    if (pImg) pImg.style.display = 'none';
    if (mTitle) mTitle.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    ov.style.background = '#000';
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('blackout-text').innerHTML = '第三關：兵貴神速・戰車奇襲<br><span style="color:#f1c40f;">韓信</span> 親造重裝戰車，橫掃千軍！';
    ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

    setTimeout(() => {
        ch3Step = 1;
        pieces = [
            // 左側縱線：步兵（起點 y=8，目標 y=1）
            { id: 'demo_pawn', type: 'pawn', side: 'red', avatar: '⚔️', char: '兵', name: '步兵(1格)', x: 2, y: 8 },
            { id: 'demo_target', type: 'obstacle', side: 'obstacle', avatar: '⛺', char: '卒', name: '楚營', x: 2, y: 1 },

            // 右側縱線：戰車（起點 y=8，目標 y=1）
            { id: 'car', type: 'rook', side: 'red', avatar: '🛞', char: '車', name: '戰車(任意)', x: 6, y: 8 },
            { id: 't1', type: 'pawn', side: 'black', avatar: '🗼', char: '卒', name: '哨塔', x: 6, y: 1 }
        ];
        renderPieces(); ov.style.opacity = '0';
        setTimeout(() => {
            ov.style.display = 'none';
            document.getElementById('chapter-title').innerText = '第三關（練習 1/3）：步兵 vs 戰車速度對比';
            document.getElementById('quest-hint').innerText = '步驟一：先點擊移動左側「步兵」（只能走1格），再點右側「戰車」一飛沖天！';
            playDialogue(CH3_STORY.intro, () => {
                state = 'MOVE_ROOK';
                // 預設先選中「步兵」，讓玩家看到只有 1 個綠點！
                selectedPiece = pieces.find(p => p.id === 'demo_pawn');
                renderPieces();
            });
        }, 1000);
    }, 1800);
}

function handleRookMove(x, y) {
    const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
    selectedPiece.x = x; selectedPiece.y = y;
    if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
    renderPieces();

    if (ch3Step === 1 && enemy) {
        ch3Step = 2; selectedPiece = null;
        pieces = [
            { id: 'car', type: 'rook', side: 'red', avatar: '🛞', char: '車', name: '戰車', x: x, y: y },
            { id: 't2', type: 'pawn', side: 'black', avatar: '💰', char: '卒', name: '糧官', x: 1, y: 3 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第三關（練習 2/3）：橫掃千軍';
        document.getElementById('quest-hint').innerText = '練習 2：分兩步走直線（先直走再橫移），吃掉左上方的楚軍糧官！';
        playDialogue(CH3_STORY.q1Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch3Step === 2 && enemy) {
        ch3Step = 3; selectedPiece = null;
        pieces.push(
            { id: 'blk', type: 'obstacle', side: 'obstacle', avatar: '🛡️', char: '兵', name: '友軍', x: 1, y: 1 },
            { id: 't3', type: 'pawn', side: 'black', avatar: '⚔️', char: '卒', name: '精銳', x: 1, y: 0 }
        );
        renderPieces();
        document.getElementById('chapter-title').innerText = '第三關（練習 3/3）：避開阻擋';
        document.getElementById('quest-hint').innerText = '練習 3：戰車不能越過友軍！請從右側空路繞道吃掉敵軍精銳！';
        playDialogue(CH3_STORY.q2Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch3Step === 3 && enemy) {
        selectedPiece = null; state = 'DONE'; renderPieces();
        document.getElementById('quest-hint').innerText = '✅ 第三關通關！已精通戰車走法！';
        playDialogue(CH3_STORY.complete, startChapter4);
    }
}
