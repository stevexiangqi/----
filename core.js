const boardWrapper = document.getElementById('board-wrapper');
let state = 'PROLOGUE';
let dialogueQueue = [];
let pendingCallback = null;
let selectedPiece = null;
let kingMoves = 0;
let kingThoughtShown = false;
let pieces = [];

const SPEAKER_AVATARS = {
    '主角（現代）': 'avatar_player_modern.png',
    '主角': 'avatar_player_ancient.png',
    '韓信（兵仙）': 'avatar_hanxin.png',
    '韓信（帥）': 'avatar_hanxin.png',
    '韓信': 'avatar_hanxin.png',
    '劉邦（帥）': 'avatar_liubang.png',
    '劉邦（心聲）': 'avatar_liubang.png',
    '張良（仕）': 'avatar_zhangliang.png',
    '蕭何（仕）': 'avatar_xiaohe.png',
    '夏侯嬰（相）': 'avatar_xiahouying.png',
    '樊噲（相）': 'avatar_fankuai.png',
    '項羽（將）': 'avatar_xiangyu.png',
    '（旁白）': '📖',
    '系統教學': '💡',
    '系統提示': '🏆',
    '⚠️ 緊急警告': '🏹',
    '楚軍眾將': '⚔️'
};

function updateDialogueAvatar(speaker) {
    const box = document.getElementById('dialogue-box');
    if (!box) return;

    if (!document.getElementById('dialogue-avatar-box')) {
        const nameEl = document.getElementById('speaker-name');
        const textEl = document.getElementById('dialogue-text');
        const nextEl = document.getElementById('next-indicator');

        const avatarBox = document.createElement('div');
        avatarBox.id = 'dialogue-avatar-box';
        avatarBox.innerHTML = '<img id="dialogue-avatar-img" src="" alt="頭像"><span id="dialogue-avatar-emoji">📖</span>';

        const contentBox = document.createElement('div');
        contentBox.id = 'dialogue-content';
        contentBox.appendChild(nameEl);
        contentBox.appendChild(textEl);
        contentBox.appendChild(nextEl);

        box.innerHTML = '';
        box.appendChild(avatarBox);
        box.appendChild(contentBox);
    }

    const imgEl = document.getElementById('dialogue-avatar-img');
    const emojiEl = document.getElementById('dialogue-avatar-emoji');
    const source = SPEAKER_AVATARS[speaker] || '📖';

    if (source.endsWith('.png') || source.endsWith('.jpg')) {
        imgEl.src = source;
        imgEl.style.display = 'block';
        emojiEl.style.display = 'none';
    } else {
        imgEl.style.display = 'none';
        emojiEl.innerText = source;
        emojiEl.style.display = 'block';
    }
}

function stopAllMiniGames() {
    if (typeof stopKingMiniGame === 'function') stopKingMiniGame();
    if (typeof stopRookMiniGame === 'function') stopRookMiniGame();
    if (typeof stopHorseMiniGame === 'function') stopHorseMiniGame();
    if (typeof stopPawnMiniGame === 'function') stopPawnMiniGame();
    if (typeof stopCannonMiniGame === 'function') stopCannonMiniGame();
}

function playDialogue(list, callback) {
    dialogueQueue = list.map(d => ({ ...d }));
    pendingCallback = callback || null;
    advanceDialogue();
}

function advanceDialogue() {
    if (!dialogueQueue.length) {
        if (pendingCallback) {
            const cb = pendingCallback;
            pendingCallback = null;
            cb();
        }
        return;
    }

    const cur = dialogueQueue.shift();
    const color = SPEAKER_COLORS[cur.speaker] || '#f0e6d2';
    updateDialogueAvatar(cur.speaker);
    document.getElementById('speaker-name').innerText = cur.speaker;
    document.getElementById('speaker-name').style.color = color;
    document.getElementById('dialogue-text').innerText = cur.text;
    document.getElementById('dialogue-text').style.color = color;

    const soulImg = document.getElementById('soul-img');
    if (soulImg && (cur.text.includes('青煙') || cur.speaker === '韓信（兵仙）')) {
        const scene = document.getElementById('soul-scene');
        const cap = document.getElementById('soul-caption');
        if (scene) scene.style.background = 'radial-gradient(circle, #1e2d42 0%, #090b10 100%)';
        soulImg.style.opacity = '1';
        soulImg.style.transform = 'translateY(0) scale(1)';
        if (cap) cap.style.opacity = '1';
    }

    if (dialogueQueue.length > 0) {
        document.getElementById('next-indicator').innerText = '▼ 點擊繼續';
    } else if (pendingCallback) {
        document.getElementById('next-indicator').innerText = '▶ 點擊進入下一步';
    } else {
        document.getElementById('next-indicator').innerText = '● 請依提示操作';
    }
}

function onPieceClick(p) {
    if (state === 'MG_HORSE' && p.type === 'grass') {
        moveHorseInMiniGame(p.x, p.y);
        return;
    }
    if (p.side === 'obstacle') return;
    if (p.side === 'black') {
        onCellClick(p.x, p.y);
        return;
    }
    if (state === 'CH6_PLAY' && p.side === 'red') {
        selectedPiece = p;
        renderPieces();
        return;
    }
    if ((state === 'MOVE_KING' && p.type === 'king') ||
        (state === 'MOVE_ADVISOR' && p.type === 'advisor') ||
        (state === 'MOVE_ELEPHANT' && p.type === 'elephant') ||
        ((state === 'MOVE_PAWN_PRE' || state === 'MOVE_PAWN_POST') && p.type === 'pawn') ||
        (state === 'MOVE_ROOK' && (p.type === 'rook' || p.id === 'demo_pawn')) ||
        (state === 'MOVE_CANNON' && (p.type === 'cannon' || p.id === 'demo_rook')) ||
        (state === 'MOVE_HORSE' && p.type === 'horse')) {
        selectedPiece = p;
        renderPieces();
    }
}

function countBetween(x1, y1, x2, y2) {
    const sx = Math.sign(x2 - x1);
    const sy = Math.sign(y2 - y1);
    let cx = x1 + sx;
    let cy = y1 + sy;
    let count = 0;
    while (cx !== x2 || cy !== y2) {
        if (pieces.some(p => p.x === cx && p.y === cy)) count++;
        cx += sx;
        cy += sy;
    }
    return count;
}

function isValidHorse(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (Math.abs(dx) === 2 && Math.abs(dy) === 1) {
        return !pieces.some(p => p.x === x1 + Math.sign(dx) && p.y === y1);
    }
    if (Math.abs(dx) === 1 && Math.abs(dy) === 2) {
        return !pieces.some(p => p.x === x1 && p.y === y1 + Math.sign(dy));
    }
    return false;
}
function canCh6Move(p, x, y) {
    const occ = pieces.find(item => item.x === x && item.y === y);
    if (occ && occ.side !== 'black') return false;
    const dx = x - p.x;
    const dy = y - p.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (p.type === 'rook') {
        return (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0) && countBetween(p.x, p.y, x, y) === 0;
    }
    if (p.type === 'horse') {
        return isValidHorse(p.x, p.y, x, y);
    }
    if (p.type === 'cannon') {
        if ((dx !== 0 && dy !== 0) || (dx === 0 && dy === 0)) return false;
        const cnt = countBetween(p.x, p.y, x, y);
        return (!occ && cnt === 0) || (occ && occ.side === 'black' && cnt === 1);
    }
    if (p.type === 'pawn') {
        return p.y >= 5 ? (dx === 0 && dy === -1) : ((dx === 0 && dy === -1) || (adx === 1 && dy === 0));
    }
    if (p.type === 'advisor') {
        return adx === 1 && ady === 1 && x >= 3 && x <= 5 && y >= 7 && y <= 9;
    }
    if (p.type === 'elephant') {
        return adx === 2 && ady === 2 && y >= 5 && !pieces.some(item => item.x === (x + p.x) / 2 && item.y === (y + p.y) / 2);
    }
    if (p.type === 'king') {
        return adx + ady === 1 && x >= 3 && x <= 5 && y >= 7 && y <= 9;
    }
    return false;
}

function showHints() {
    if (state === 'MG_ROOK' && typeof showRookMiniGameHints === 'function') { showRookMiniGameHints(); return; }
    if (state === 'MG_HORSE' && typeof showHorseMiniGameHints === 'function') { showHorseMiniGameHints(); return; }
    if (state === 'MG_PAWN' && typeof showPawnMiniGameHints === 'function') { showPawnMiniGameHints(); return; }
    if (state === 'MG_CANNON' && typeof showCannonMiniGameHints === 'function') { showCannonMiniGameHints(); return; }

    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move', 'danger-zone'));
    if (!selectedPiece) return;

    document.querySelectorAll('.cell').forEach(cell => {
        const c = +cell.dataset.x;
        const r = +cell.dataset.y;
        const occupant = pieces.find(p => p.x === c && p.y === r);
        const dx = c - selectedPiece.x;
        const dy = r - selectedPiece.y;
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);

        if (state === 'MG_KING') {
            if (adx + ady === 1 && c >= 3 && c <= 5 && r >= 7 && r <= 9) cell.classList.add('valid-move');
            return;
        }
        if (occupant && occupant.side !== 'black') return;

        if (state === 'CH6_PLAY') {
            if (canCh6Move(selectedPiece, c, r)) cell.classList.add('valid-move');
            return;
        }
        if (state === 'MOVE_KING' && adx + ady === 1) {
            cell.classList.add(c >= 3 && c <= 5 && r >= 7 && r <= 9 ? 'valid-move' : 'danger-zone');
        }
        if (state === 'MOVE_ADVISOR' && adx === 1 && ady === 1 && c >= 3 && c <= 5 && r >= 7 && r <= 9) {
            cell.classList.add('valid-move');
        }
        if (state === 'MOVE_ELEPHANT' && adx === 2 && ady === 2 && !pieces.some(p => p.x === (c + selectedPiece.x) / 2 && p.y === (r + selectedPiece.y) / 2)) {
            cell.classList.add(r >= 5 ? 'valid-move' : 'danger-zone');
        }
        if (state === 'MOVE_PAWN_PRE' && dx === 0 && dy === -1) {
            cell.classList.add('valid-move');
        }
        if (state === 'MOVE_PAWN_POST') {
            if ((dx === 0 && dy === -1) || (adx === 1 && dy === 0)) cell.classList.add('valid-move');
            if (dx === 0 && dy === 1) cell.classList.add('danger-zone');
        }
        if (state === 'MOVE_ROOK' && selectedPiece.type === 'rook' && (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0) && countBetween(selectedPiece.x, selectedPiece.y, c, r) === 0) {
            cell.classList.add('valid-move');
        }
        if (state === 'MOVE_ROOK' && selectedPiece.id === 'demo_pawn' && dx === 0 && dy === -1) {
            cell.classList.add('valid-move');
        }
        if (state === 'MOVE_CANNON' && (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0)) {
            const cnt = countBetween(selectedPiece.x, selectedPiece.y, c, r);
            if (selectedPiece.id === 'demo_rook' && !occupant && cnt === 0) cell.classList.add('valid-move');
            if (selectedPiece.type === 'cannon' && ((!occupant && cnt === 0) || (occupant && occupant.side === 'black' && cnt === 1))) cell.classList.add('valid-move');
        }
        if (state === 'MOVE_HORSE' && isValidHorse(selectedPiece.x, selectedPiece.y, c, r)) {
            cell.classList.add('valid-move');
        }
    });
}

function onCellClick(x, y) {
    if (state === 'MG_KING') { moveKingInMiniGame(x, y); return; }
    if (state === 'MG_ROOK') { moveRookInMiniGame(x, y); return; }
    if (state === 'MG_HORSE') { moveHorseInMiniGame(x, y); return; }
    if (state === 'MG_PAWN') { movePawnInMiniGame(x, y); return; }
    if (state === 'MG_CANNON') { moveCannonInMiniGame(x, y); return; }

    if (!selectedPiece) return;
    const dx = x - selectedPiece.x;
    const dy = y - selectedPiece.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (state === 'CH6_PLAY') {
        if (canCh6Move(selectedPiece, x, y)) handleCh6Move(x, y);
        return;
    }
    if (state === 'MOVE_KING' && adx + ady === 1) {
        if (x >= 3 && x <= 5 && y >= 7 && y <= 9) {
            const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
            selectedPiece.x = x;
            selectedPiece.y = y;
            if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
            kingMoves++;
            renderPieces();

            const cupsLeft = pieces.some(p => p.side === 'black');
            if (!cupsLeft && !kingThoughtShown) {
                kingThoughtShown = true;
                playDialogue(STORY.kingInnerThought);
            }
        } else {
            triggerArrowWarning(x, y);
        }
    } else if (state === 'MOVE_ADVISOR' && adx === 1 && ady === 1 && x >= 3 && x <= 5 && y >= 7 && y <= 9) {
        const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
        handleAdvisorStep(x, y, enemy);
    } else if (state === 'MOVE_ELEPHANT' && adx === 2 && ady === 2) {
        if (pieces.some(p => p.x === (x + selectedPiece.x) / 2 && p.y === (y + selectedPiece.y) / 2)) return;
        if (y < 5) { playDialogue(STORY.elephantRiverWarn); return; }
        const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
        handleElephantStep(x, y, enemy);
    } else if (state === 'MOVE_PAWN_PRE' || state === 'MOVE_PAWN_POST') {
        handlePawnChapter2(x, y, dx, dy, adx);
    } else if (state === 'MOVE_ROOK' && selectedPiece.id === 'demo_pawn' && dx === 0 && dy === -1) {
        selectedPiece.x = x;
        selectedPiece.y = y;
        renderPieces();
        document.getElementById('dialogue-text').innerText = '「步兵一次只能走一格，太慢了！快點擊右側的『戰車』體驗神速衝鋒！」';
    } else if (state === 'MOVE_ROOK' && selectedPiece.type === 'rook' && (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0)) {
        if (countBetween(selectedPiece.x, selectedPiece.y, x, y) === 0) handleRookMove(x, y);
    } else if (state === 'MOVE_CANNON' && (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0)) {
        const occupant = pieces.find(p => p.x === x && p.y === y);
        const cnt = countBetween(selectedPiece.x, selectedPiece.y, x, y);
        if (selectedPiece.id === 'demo_rook' && !occupant && cnt === 0) {
            selectedPiece.x = x;
            selectedPiece.y = y;
            renderPieces();
            document.getElementById('dialogue-text').innerText = '「戰車被巨石擋住，繞路要走整整三步太慢了！快點擊下方的『投石車(炮)』一發隔石轟炸！」';
        } else if (selectedPiece.type === 'cannon' && ((!occupant && cnt === 0) || (occupant && occupant.side === 'black' && cnt === 1))) {
            handleCannonMove(x, y);
        }
    } else if (state === 'MOVE_HORSE' && isValidHorse(selectedPiece.x, selectedPiece.y, x, y)) {
        handleHorseMove(x, y);
    }
}
