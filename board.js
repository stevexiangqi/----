const COLS = 9, ROWS = 10, CELL = 50, OFF = 25;
const canvas = document.getElementById('board-canvas');
const ctx = canvas.getContext('2d');
const gridLayer = document.getElementById('grid-layer');
let lastPieceCount = 0;

function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#3d2610'; ctx.lineWidth = 2;

    for (let r = 0; r < ROWS; r++) {
        ctx.beginPath(); ctx.moveTo(OFF, OFF + r * CELL);
        ctx.lineTo(OFF + 8 * CELL, OFF + r * CELL); ctx.stroke();
    }
    for (let c = 0; c < COLS; c++) {
        ctx.beginPath(); ctx.moveTo(OFF + c * CELL, OFF);
        if (c === 0 || c === 8) ctx.lineTo(OFF + c * CELL, OFF + 9 * CELL);
        else {
            ctx.lineTo(OFF + c * CELL, OFF + 4 * CELL);
            ctx.moveTo(OFF + c * CELL, OFF + 5 * CELL);
            ctx.lineTo(OFF + c * CELL, OFF + 9 * CELL);
        }
        ctx.stroke();
    }

    ctx.fillStyle = 'rgba(184, 41, 47, 0.15)';
    ctx.fillRect(OFF + 3 * CELL, OFF + 7 * CELL, 2 * CELL, 2 * CELL);
    ctx.beginPath();
    ctx.moveTo(OFF + 3 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 5 * CELL, OFF + 9 * CELL);
    ctx.moveTo(OFF + 5 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 3 * CELL, OFF + 9 * CELL);
    ctx.stroke();

    ctx.font = 'bold 24px "Microsoft JhengHei", serif'; ctx.fillStyle = '#3d2610';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('楚 河', OFF + 2 * CELL, OFF + 4.5 * CELL);
    ctx.fillText('漢 界', OFF + 6 * CELL, OFF + 4.5 * CELL);
}

function initCells() {
    gridLayer.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell'; cell.dataset.x = c; cell.dataset.y = r;
            cell.style.left = (OFF + c * CELL) + 'px'; cell.style.top = (OFF + r * CELL) + 'px';
            cell.onclick = () => onCellClick(c, r);
            gridLayer.appendChild(cell);
        }
    }
}

function renderPieces() {
    // 自動判斷播放「吃子戰鼓聲」或「木質落子聲」
    if (typeof playMoveSound === 'function' && pieces.length > 0) {
        if (lastPieceCount > 0 && pieces.length < lastPieceCount) playCaptureSound();
        else playMoveSound();
    }
    lastPieceCount = pieces.length;

    document.querySelectorAll('.piece').forEach(el => el.remove());
    pieces.forEach(p => {
        const el = document.createElement('div');
        const isSel = selectedPiece && selectedPiece.id === p.id ? 'selected' : '';
        const isEnemy = p.side === 'black' ? 'target-enemy' : '';
        el.className = `piece ${p.side} ${isSel} ${isEnemy}`;
        el.style.left = (OFF + p.x * CELL) + 'px'; el.style.top = (OFF + p.y * CELL) + 'px';
        el.innerHTML = `<span class="piece-avatar">${p.avatar}</span><span class="piece-name">${p.name}</span><span class="piece-badge">${p.char}</span>`;
        el.onclick = (e) => {
            e.stopPropagation();
            if (p.side === 'black') onCellClick(p.x, p.y);
            else onPieceClick(p);
        };
        gridLayer.appendChild(el);
    });
    showHints();
}
