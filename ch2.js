let ch2Step = 0;

function startChapter2() {
    const pImg = document.getElementById('prologue-img');
    const mTitle = document.getElementById('main-game-title');
    if (pImg) pImg.style.display = 'none';
    if (mTitle) mTitle.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    ov.style.background = '#000';
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('blackout-text').innerHTML = '第二關：鉅鹿之戰・破釜沉舟<br><span style="color:#a29bfe;">西楚霸王・項羽</span> 騎烏騅馬登場，下令全軍負糧渡河！';
    ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

    setTimeout(() => {
        ch2Step = 1;
        // 以項羽視角演繹：下方放置項羽(將)與負重死士(卒)，上方放置敵軍
        pieces = [
            { id: 'xiangyu', type: 'king', side: 'red', avatar: '🐎', char: '將', name: '項羽', x: 4, y: 9 },
            { id: 'pawn1', type: 'pawn', side: 'red', avatar: '🎒', char: '卒', name: '負糧卒', x: 4, y: 6 },
            { id: 'guard1', type: 'pawn', side: 'black', avatar: '🛡️', char: '兵', name: '敵哨', x: 2, y: 4 }
        ];
        renderPieces(); ov.style.opacity = '0';
        setTimeout(() => {
            ov.style.display = 'none';
            document.getElementById('chapter-title').innerText = '第二關（練習 1/3）：負重三日糧渡河';
            document.getElementById('quest-hint').innerText = '練習 1：背負重糧行動力低，請操控「負糧卒」一步步向前跨過楚河！';
            playDialogue(STORY.stage2Intro, () => {
                state = 'MOVE_PAWN_PRE';
                selectedPiece = pieces.find(p => p.id === 'pawn1');
                renderPieces();
            });
        }, 1000);
    }, 1800);
}

// 處理第二關「兵／卒」的三道練習題
function handlePawnChapter2(x, y, dx, dy, adx) {
    if (state === 'MOVE_PAWN_PRE' && dx === 0 && dy === -1) {
        selectedPiece.x = x; selectedPiece.y = y; renderPieces();
        if (y <= 4) { // 跨過楚河！
            ch2Step = 2;
            state = 'MOVE_PAWN_POST';
            selectedPiece.avatar = '🔥';
            selectedPiece.name = '過河卒';
            renderPieces();
            document.getElementById('chapter-title').innerText = '第二關（練習 2/3）：破釜沉舟橫掃';
            document.getElementById('quest-hint').innerText = '練習 2：過河戰力上升！操作「過河卒」左右橫移，吃掉左側敵哨！';
            playDialogue(STORY.pawnCrossedRiver);
        }
    } else if (state === 'MOVE_PAWN_POST') {
        if (dx === 0 && dy === 1) { playDialogue(STORY.pawnRetreatWarn); return; }
        if ((dx === 0 && dy === -1) || (adx === 1 && dy === 0)) {
            const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
            selectedPiece.x = x; selectedPiece.y = y;
            if (enemy) {
                pieces = pieces.filter(p => p.id !== enemy.id);
                renderPieces();
                if (ch2Step === 2) {
                    ch2Step = 3;
                    pieces.push({ id: 'guard2', type: 'pawn', side: 'black', avatar: '⚔️', char: '將', name: '秦軍將', x: 4, y: 2 });
                    renderPieces();
                    document.getElementById('chapter-title').innerText = '第二關（練習 3/3）：有進無退決死戰';
                    document.getElementById('quest-hint').innerText = '練習 3：靈活運用向前與橫移（不可後退），吃掉前方的秦軍將！';
                    playDialogue(STORY.pawnQ2Done);
                } else if (ch2Step === 3) {
                    selectedPiece = null; renderPieces();
                    playDialogue(STORY.stage2Complete, startChapter3);
                }
            } else {
                renderPieces();
            }
        }
    }
}