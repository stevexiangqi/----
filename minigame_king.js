(function hideMiniGameRedRings() {
    if (document.getElementById('mg-no-red-ring-css')) return;
    const style = document.createElement('style');
    style.id = 'mg-no-red-ring-css';
    style.innerHTML = `
        /* 只要處於任何試煉小遊戲（state 以 MG_ 開頭），一律隱藏目標紅圈與吃子紅框 */
        body[data-mg="true"] .capture-ring,
        body[data-mg="true"] .capture-dot,
        body[data-mg="true"] .valid-capture,
        body[data-mg="true"] .cell.capture,
        body[data-mg="true"] .cell.can-capture,
        body[data-mg="true"] .piece.black.targetable,
        body[data-mg="true"] .piece.capture-target {
            display: none !important;
            border-color: transparent !important;
            box-shadow: none !important;
        }
        /* 針對直接加在黑方棋子上的紅色外光圈或偽元素 */
        body[data-mg="true"] .piece.black {
            box-shadow: 0 3px 6px rgba(0,0,0,0.45) !important;
            animation: none !important;
        }
        body[data-mg="true"] .piece.black::before,
        body[data-mg="true"] .piece.black::after {
            display: none !important;
            content: none !important;
        }
    `;
    document.head.appendChild(style);

    // 自動偵測目前是否正在玩小遊戲（MG_ 開頭狀態）
    setInterval(() => {
        const isMg = typeof state === 'string' && state.startsWith('MG_');
        document.body.setAttribute('data-mg', isMg ? 'true' : 'false');
    }, 200);
})();

if (typeof getPieceAt !== 'function') {
    window.getPieceAt = (x, y) => pieces.find(p => p.x === x && p.y === y);
}
if (typeof showMgFloatingText !== 'function') {
    window.showMgFloatingText = (x, y, text, color) => {
        const el = document.createElement('div');
        el.className = 'mg-fx'; el.innerText = text;
        el.style.cssText = `position:absolute; left:${OFF + x * CELL}px; top:${OFF + y * CELL - 26}px; transform:translateX(-50%); background:rgba(0,0,0,0.8); color:${color}; font-weight:bold; font-size:0.75rem; padding:2px 6px; border-radius:4px; pointer-events:none; z-index:40; white-space:nowrap; transition:all 0.6s ease-out;`;
        gridLayer.appendChild(el);
        setTimeout(() => { el.style.top = (OFF + y * CELL - 46) + 'px'; el.style.opacity = '0'; }, 30);
        setTimeout(() => el.remove(), 650);
    };
}


let mgKingTimer = null, mgKingTick = 0, mgKingTimeLeft = 60;
let mgKingDodged = 0, mgKingHits = 0, mgArrows = [];
const MG_KING_MAX_HITS = 3;

function startKingMiniGame() {
    stopKingMiniGame();
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);
    state = 'MG_KING_INTRO';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text'), sb = document.getElementById('start-btn');
    if (sb) sb.style.display = 'none';
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:12px;">🏹 帥之試煉：八方箭雨</h2>
        <div style="text-align:left; display:inline-block; color:#f0e6d2; line-height:1.8; font-size:0.95rem; background:rgba(0,0,0,0.4); padding:14px 18px; border-radius:8px; border:1px solid #8c6239;">
            <p style="margin:4px 0;">👑 <b>走位規則：</b>元帥不可踏出 <b>3×3 九宮</b>，每次只能<b>上下左右移動一格</b>。</p>
            <p style="margin:4px 0;">⚠️ <b>預警提示：</b>敵軍將從<b>上方、左方、右方</b>射出單發冷箭，發射前會亮起<b style="color:#ff4757;">紅色瞄準線</b>。</p>
            <p style="margin:4px 0;">🕹️ <b>操作方式：</b>點擊相鄰格子，或使用鍵盤 <b>方向鍵 / WASD</b> 閃避。</p>
            <p style="margin:4px 0;">🎯 <b>過關條件：</b>撐過 <b>60 秒</b>（最多承受 <b>${MG_KING_MAX_HITS} 箭</b>）。</p>
        </div>
        <div style="margin-top:18px; display:flex; gap:12px; justify-content:center;">
            <button class="nav-btn" style="padding:10px 24px; border-color:#f1c40f; color:#f1c40f; font-weight:bold;" onclick="beginKingMiniGameLoop()">⚔️ 開始挑戰</button>
            <button class="nav-btn" style="padding:10px 18px;" onclick="showGrandFinale()">🔙 返回大廳</button>
        </div>`;
    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 30);
}

function beginKingMiniGameLoop() {
    stopKingMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    state = 'MG_KING'; mgKingTick = 0; mgKingTimeLeft = 60; mgKingDodged = 0; mgKingHits = 0; mgArrows = [];
    boardWrapper.style.opacity = '1'; initCells();
    pieces = [{ id: 'liu_mg', type: 'king', side: 'red', avatar: '👑', char: '帥', name: '劉邦', x: 4, y: 8 }];
    selectedPiece = pieces[0];
    drawKingMiniGameBoard(); renderPieces();
    document.getElementById('chapter-title').innerText = '🏹 帥之試煉：八方箭雨（60秒）';
    updateKingMiniGameHUD();
    document.getElementById('speaker-name').innerText = '劉邦（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「四面皆是伏兵！留意紅色瞄準線，在九宮格內靈活閃避冷箭！」';
    document.getElementById('next-indicator').innerText = '● 限時 60 秒・最多承受 3 箭';
    mgKingTimer = setInterval(updateKingMiniGameLoop, 100);
}

function stopKingMiniGame() {
    if (mgKingTimer) { clearInterval(mgKingTimer); mgKingTimer = null; }
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function drawKingMiniGameBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(44, 62, 80, 0.25)';
    ctx.fillRect(OFF + 2.5 * CELL, OFF + 2.8 * CELL, 3 * CELL, 3.7 * CELL);
    ctx.fillRect(OFF - 0.3 * CELL, OFF + 6.5 * CELL, 2.8 * CELL, 3 * CELL);
    ctx.fillRect(OFF + 5.5 * CELL, OFF + 6.5 * CELL, 2.8 * CELL, 3 * CELL);

    mgArrows.forEach(a => {
        if (a.warn > 0) {
            ctx.save();
            ctx.strokeStyle = a.warn % 2 === 0 ? 'rgba(255, 71, 87, 0.85)' : 'rgba(255, 165, 2, 0.5)';
            ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.beginPath();
            if (a.dir === 'down') { ctx.moveTo(OFF + a.x * CELL, OFF + 3 * CELL); ctx.lineTo(OFF + a.x * CELL, OFF + 9.3 * CELL); }
            else if (a.dir === 'right') { ctx.moveTo(OFF, OFF + a.y * CELL); ctx.lineTo(OFF + 5.3 * CELL, OFF + a.y * CELL); }
            else { ctx.moveTo(OFF + 8 * CELL, OFF + a.y * CELL); ctx.lineTo(OFF + 2.7 * CELL, OFF + a.y * CELL); }
            ctx.stroke(); ctx.restore();
        }
    });

    ctx.fillStyle = 'rgba(241, 196, 15, 0.18)';
    ctx.fillRect(OFF + 3 * CELL, OFF + 7 * CELL, 2 * CELL, 2 * CELL);
    ctx.strokeStyle = '#3d2610'; ctx.lineWidth = 3;
    for (let r = 7; r <= 9; r++) { ctx.beginPath(); ctx.moveTo(OFF + 3 * CELL, OFF + r * CELL); ctx.lineTo(OFF + 5 * CELL, OFF + r * CELL); ctx.stroke(); }
    for (let c = 3; c <= 5; c++) { ctx.beginPath(); ctx.moveTo(OFF + c * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + c * CELL, OFF + 9 * CELL); ctx.stroke(); }
    ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(OFF + 3 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 5 * CELL, OFF + 9 * CELL);
    ctx.moveTo(OFF + 5 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 3 * CELL, OFF + 9 * CELL);
    ctx.stroke();

    ctx.font = 'bold 14px "Microsoft JhengHei", serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#3d2610';
    ctx.fillText('⛺ 九宮帥帳（3×3）', OFF + 4 * CELL, OFF + 9.55 * CELL);
    ctx.fillStyle = '#c0392b';
    ctx.fillText('🏹 北面伏兵', OFF + 4 * CELL, OFF + 2.65 * CELL);
    ctx.fillText('🏹 西面', OFF + 1 * CELL, OFF + 6.35 * CELL);
    ctx.fillText('🏹 東面', OFF + 7 * CELL, OFF + 6.35 * CELL);
}

function updateKingMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgKingTimeLeft}秒</b> ｜ ⚡ 閃避：<b style="color:#2ecc71;">${mgKingDodged}箭</b> ｜ ❤️ 生命：<b style="color:#ff4757;">${MG_KING_MAX_HITS - mgKingHits}/${MG_KING_MAX_HITS}</b>`;
}
function showMgFloatingText(x, y, text, color) {
    const el = document.createElement('div');
    el.className = 'mg-fx'; el.innerText = text;
    el.style.cssText = `position:absolute; left:${OFF + x * CELL}px; top:${OFF + y * CELL - 26}px; transform:translateX(-50%); background:rgba(0,0,0,0.8); color:${color}; font-weight:bold; font-size:0.75rem; padding:2px 6px; border-radius:4px; pointer-events:none; z-index:40; white-space:nowrap; transition:all 0.6s ease-out;`;
    gridLayer.appendChild(el);
    setTimeout(() => { el.style.top = (OFF + y * CELL - 46) + 'px'; el.style.opacity = '0'; }, 30);
    setTimeout(() => el.remove(), 650);
}

function moveKingInMiniGame(tx, ty) {
    if (state !== 'MG_KING') return;
    const liu = pieces.find(p => p.id === 'liu_mg');
    if (!liu) return;
    if (Math.abs(tx - liu.x) + Math.abs(ty - liu.y) === 1 && tx >= 3 && tx <= 5 && ty >= 7 && ty <= 9) {
        liu.x = tx; liu.y = ty;
        if (typeof playMoveSound === 'function') playMoveSound();
        const hitIdx = mgArrows.findIndex(a => a.warn === 0 && a.x === tx && a.y === ty);
        if (hitIdx !== -1) { mgArrows.splice(hitIdx, 1); handleKingHit(tx, ty); }
        syncMiniGamePieces();
    }
}

function handleKingHit(x, y) {
    mgKingHits++;
    if (typeof playWarnSound === 'function') playWarnSound();
    boardWrapper.classList.add('shake');
    setTimeout(() => boardWrapper.classList.remove('shake'), 300);
    showMgFloatingText(x, y, '💥 中箭！-1', '#ff4757');
    updateKingMiniGameHUD();
    if (mgKingHits >= MG_KING_MAX_HITS) finishKingMiniGame(false);
}

function syncMiniGamePieces() {
    const liu = pieces.find(p => p.id === 'liu_mg');
    const dirIcon = { down: '⬇️', right: '➡️', left: '⬅️' };
    pieces = [liu, ...mgArrows.map(a => ({
        id: a.id, type: 'pawn', side: 'black', avatar: a.warn > 0 ? '⚠️' : dirIcon[a.dir],
        char: a.warn > 0 ? '瞄準' : '冷箭', name: '敵箭', x: a.x, y: a.y
    }))];
    drawKingMiniGameBoard(); renderPieces();
}

function updateKingMiniGameLoop() {
    if (state !== 'MG_KING') { stopKingMiniGame(); return; }
    mgKingTick++;
    if (mgKingTick % 10 === 0) {
        mgKingTimeLeft--; updateKingMiniGameHUD();
        if (mgKingTimeLeft <= 0) { finishKingMiniGame(true); return; }
    }
    const spawnInterval = mgKingTimeLeft > 40 ? 18 : (mgKingTimeLeft > 20 ? 14 : 10);
    if (mgKingTick % spawnInterval === 1) {
        const dir = ['down', 'right', 'left'][Math.floor(Math.random() * 3)];
        const ax = dir === 'down' ? 3 + Math.floor(Math.random() * 3) : (dir === 'right' ? 0 : 8);
        const ay = dir === 'down' ? 3 : 7 + Math.floor(Math.random() * 3);
        mgArrows.push({ id: 'arr_' + mgKingTick + '_' + Math.random(), dir, x: ax, y: ay, warn: 8 });
    }
    if (mgKingTick % 2 === 0) {
        const liu = pieces.find(p => p.id === 'liu_mg'), nextArrows = [];
        for (const a of mgArrows) {
            if (a.warn > 0) { a.warn -= 2; nextArrows.push(a); continue; }
            if (a.dir === 'down') a.y++; else if (a.dir === 'right') a.x++; else a.x--;
            if (liu && a.x === liu.x && a.y === liu.y) {
                handleKingHit(liu.x, liu.y);
                if (state !== 'MG_KING') return;
                continue;
            }
            if ((a.dir === 'down' && a.y > 9) || (a.dir === 'right' && a.x > 5) || (a.dir === 'left' && a.x < 3)) {
                mgKingDodged++; updateKingMiniGameHUD();
            } else { nextArrows.push(a); }
        }
        mgArrows = nextArrows;
    }
    syncMiniGamePieces();
}

function finishKingMiniGame(isWin) {
    stopKingMiniGame(); state = 'MG_KING_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = isWin
        ? `<h2 style="color:#f1c40f;">🏆 八方箭雨・試煉成功！</h2><p style="color:#f0e6d2;line-height:1.8;">劉邦在九宮帥帳內身法如電，成功閃避了 <b style="color:#2ecc71;font-size:1.2rem;">${mgKingDodged} 支</b> 致命冷箭！</p>`
        : `<h2 style="color:#ff4757;">💔 身中數箭・試煉失敗</h2><p style="color:#f0e6d2;line-height:1.8;">元帥已承受 ${MG_KING_MAX_HITS} 箭（共閃避 <b style="color:#f1c40f;">${mgKingDodged} 支</b>）！<br>提示：看到<b style="color:#ff4757;">紅色虛線</b>亮起時，立刻往垂直方向走一格躲避！</p>`;
    txt.innerHTML += `<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;"><button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="beginKingMiniGameLoop()">🔄 再挑戰一次</button><button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button></div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 50);
}

window.addEventListener('keydown', (e) => {
    if (state !== 'MG_KING') return;
    const liu = pieces.find(p => p.id === 'liu_mg');
    if (!liu) return;
    let nx = liu.x, ny = liu.y;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') ny--;
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') ny++;
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') nx--;
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') nx++;
    else return;
    e.preventDefault();
    moveKingInMiniGame(nx, ny);
});

