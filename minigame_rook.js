if (typeof getPieceAt !== 'function') {
    window.getPieceAt = (x, y) => pieces.find(p => p.x === x && p.y === y);
}
let mgRookTimer = null, mgRookTick = 0, mgRookTimeLeft = 60;
let mgRookLoaded = 0, mgRookMoves = 0;

function startRookMiniGame() {
    stopRookMiniGame();
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);
    state = 'MG_ROOK_INTRO';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text'), sb = document.getElementById('start-btn');
    if (sb) sb.style.display = 'none';
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:12px;">🛞 車之試煉：暗度奇襲</h2>
        <div style="text-align:left; display:inline-block; color:#f0e6d2; line-height:1.8; font-size:0.95rem; background:rgba(0,0,0,0.4); padding:14px 18px; border-radius:8px; border:1px solid #8c6239;">
            <p style="margin:4px 0;">🛞 <b>直線奔襲：</b>暗襲車可沿著<b>上下左右直線</b>任意移動（不可越過其他士兵）。</p>
            <p style="margin:4px 0;">🪖 <b>接兵上車：</b>直接撞上漢兵（🪖）即可將其暗藏入車，場上隨時保持 7 名漢兵。</p>
            <p style="margin:4px 0;">🔄 <b>兩步一動：</b>第 1 步先走直線對齊目標「捉」住漢兵，第 2 步再衝過去接應（每移動 2 步會有 1 名漢兵換位）。</p>
            <p style="margin:4px 0;">🎯 <b>挑戰目標：</b>限時 <b>60 秒</b>，集結越多漢軍精兵評價越高！</p>
        </div>
        <div style="margin-top:18px; display:flex; gap:12px; justify-content:center;">
            <button class="nav-btn" style="padding:10px 24px; border-color:#f1c40f; color:#f1c40f; font-weight:bold;" onclick="beginRookMiniGameLoop()">⚔️ 開始挑戰</button>
            <button class="nav-btn" style="padding:10px 18px;" onclick="showGrandFinale()">🔙 返回大廳</button>
        </div>`;
    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 30);
}

function beginRookMiniGameLoop() {
    stopRookMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    state = 'MG_ROOK';
    mgRookTick = 0; mgRookTimeLeft = 60; mgRookLoaded = 0; mgRookMoves = 0;
    boardWrapper.style.opacity = '1'; drawBoard(); initCells();
    pieces = [{ id: 'rook_mg', type: 'rook', side: 'red', avatar: '🛞', char: '車', name: '暗襲車', x: 4, y: 5 }];
    selectedPiece = pieces[0]; refillRookSoldiers(); renderPieces();
    document.getElementById('chapter-title').innerText = '🛞 車之試煉：暗度奇襲（60秒）';
    updateRookMiniGameHUD();
    document.getElementById('speaker-name').innerText = '韓信（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「效法木馬奇計，暗藏精兵入車！戰車可先走 1 步對齊直線『捉』住漢兵，第 2 步再衝過去接上車（每次只會有 1 名漢兵換位）！」';
    document.getElementById('next-indicator').innerText = '● 場上隨時保持 7 名漢兵・兩步一動';
    mgRookTimer = setInterval(updateRookMiniGameLoop, 100);
}

function stopRookMiniGame() {
    if (mgRookTimer) { clearInterval(mgRookTimer); mgRookTimer = null; }
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function refillRookSoldiers() {
    const rook = pieces.find(p => p.id === 'rook_mg');
    if (!rook) return;
    let currentCount = pieces.filter(p => p.isSoldier).length;
    while (currentCount < 7) {
        const sx = Math.floor(Math.random() * 9);
        const sy = Math.floor(Math.random() * 10);
        if (!getPieceAt(sx, sy)) {
            pieces.push({ id: 'sol_' + Date.now() + '_' + Math.random(), type: 'pawn', side: 'black', avatar: '🪖', char: '兵', name: '漢軍精兵', isSoldier: true, x: sx, y: sy });
            currentCount++;
        }
    }
}

function scatterOneRookSoldier() {
    const soldiers = pieces.filter(p => p.isSoldier);
    if (soldiers.length === 0) return;
    const victim = soldiers[Math.floor(Math.random() * soldiers.length)];
    let attempts = 0;
    while (attempts < 50) {
        attempts++;
        const nx = Math.floor(Math.random() * 9), ny = Math.floor(Math.random() * 10);
        if (!getPieceAt(nx, ny)) {
            victim.x = nx; victim.y = ny;
            showMgFloatingText(nx, ny, '👣 1名漢兵轉移', '#48dbfb');
            break;
        }
    }
}

function updateRookMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        const remSteps = 2 - (mgRookMoves % 2);
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgRookTimeLeft}秒</b> ｜ 🪖 載兵：<b style="color:#2ecc71;">${mgRookLoaded}名</b> ｜ 🔄 距下名換位：<b style="color:#48dbfb;">${remSteps} 步</b>`;
    }
}

function moveRookInMiniGame(tx, ty) {
    if (state !== 'MG_ROOK') return;
    const rook = pieces.find(p => p.id === 'rook_mg');
    if (!rook) return;
    if (tx !== rook.x && ty !== rook.y) { playWarnSound(); return; }
    if (tx === rook.x && ty === rook.y) return;

    if (tx === rook.x) {
        const step = ty > rook.y ? 1 : -1;
        for (let y = rook.y + step; y !== ty; y += step) {
            if (getPieceAt(tx, y)) { playWarnSound(); showMgFloatingText(tx, y, '⚠️ 路徑受阻！', '#ff4757'); return; }
        }
    } else {
        const step = tx > rook.x ? 1 : -1;
        for (let x = rook.x + step; x !== tx; x += step) {
            if (getPieceAt(x, ty)) { playWarnSound(); showMgFloatingText(x, ty, '⚠️ 路徑受阻！', '#ff4757'); return; }
        }
    }

    const target = getPieceAt(tx, ty);
    rook.x = tx; rook.y = ty;
    mgRookMoves++;

    if (target && target.isSoldier) {
        pieces = pieces.filter(p => p.id !== target.id);
        mgRookLoaded++; playCaptureSound();
        showMgFloatingText(tx, ty, '🪖 +1 精兵上車！', '#2ecc71');
        refillRookSoldiers();
    } else { playMoveSound(); }

    if (mgRookMoves % 2 === 0) {
        scatterOneRookSoldier();
    }
    renderPieces(); updateRookMiniGameHUD();
}

function updateRookMiniGameLoop() {
    if (state !== 'MG_ROOK') { stopRookMiniGame(); return; }
    mgRookTick++;
    if (mgRookTick % 10 === 0) {
        mgRookTimeLeft--; updateRookMiniGameHUD();
        if (mgRookTimeLeft <= 0) finishRookMiniGame();
    }
}

function finishRookMiniGame() {
    stopRookMiniGame(); state = 'MG_ROOK_END';
    let rank = mgRookLoaded >= 26 ? '神出鬼沒・奇襲統帥' : (mgRookLoaded >= 16 ? '疾如雷電・先鋒校尉' : '初窺門徑・運兵偏將');
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `<h2 style="color:#f1c40f;">🛞 暗度奇襲・試煉結算</h2>
        <p style="color:#f0e6d2;line-height:1.9;">60 秒內暗襲車共成功接應 <b style="color:#2ecc71;font-size:1.3rem;">${mgRookLoaded} 名</b> 漢軍精兵！<br>獲得稱號：<b style="color:#48dbfb;">【${rank}】</b></p>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="beginRookMiniGameLoop()">🔄 再闖一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}
