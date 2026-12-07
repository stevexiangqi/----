let mgRookTimer = null, mgRookTick = 0, mgRookTimeLeft = 60, mgRookLoaded = 0, mgRookMoves = 0;

function startRookMiniGame() {
    stopRookMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);

    state = 'MG_ROOK';
    mgRookTick = 0; mgRookTimeLeft = 60; mgRookLoaded = 0; mgRookMoves = 0;

    boardWrapper.style.opacity = '1';
    drawBoard();
    initCells();

    pieces = [{ id: 'rook_mg', type: 'rook', side: 'red', avatar: '🛞', char: '車', name: '暗襲車', x: 4, y: 5 }];
    selectedPiece = pieces[0];
    refillRookSoldiers();
    renderPieces();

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
    while (pieces.filter(p => p.id !== 'rook_mg').length < 7) {
        const rx = Math.floor(Math.random() * 9);
        const ry = Math.floor(Math.random() * 10);
        const occupied = pieces.some(p => p.x === rx && p.y === ry);
        const tooClose = rook && (Math.abs(rx - rook.x) + Math.abs(ry - rook.y) < 2);
        if (!occupied && !tooClose) {
            pieces.push({
                id: 'rsol_' + Date.now() + '_' + Math.random(),
                type: 'pawn', side: 'black', avatar: '🪖', char: '兵', name: '漢兵', x: rx, y: ry
            });
        }
    }
}

function showRookMiniGameHints() {
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move', 'danger-zone'));
    const rook = pieces.find(p => p.id === 'rook_mg');
    if (!rook) return;
    document.querySelectorAll('.cell').forEach(cell => {
        const cx = +cell.dataset.x, cy = +cell.dataset.y;
        if ((cx === rook.x || cy === rook.y) && !(cx === rook.x && cy === rook.y)) {
            if (countBetween(rook.x, rook.y, cx, cy) === 0) cell.classList.add('valid-move');
        }
    });
}
function updateRookMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgRookTimeLeft}秒</b> ｜ 🛞 已藏：<b style="color:#2ecc71;">${mgRookLoaded}人</b> ｜ 🔄 距兵動：<b style="color:#48dbfb;">${2 - mgRookMoves} 步</b>`;
    }
}

function stepRookSoldiers() {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const soldiers = pieces.filter(p => p.id !== 'rook_mg');
    if (soldiers.length === 0) return;

    const shuffled = soldiers.sort(() => Math.random() - 0.5);
    for (const p of shuffled) {
        const validDirs = dirs.filter(([dx, dy]) => {
            const nx = p.x + dx, ny = p.y + dy;
            return nx >= 0 && nx < 9 && ny >= 0 && ny < 10 && !pieces.some(other => other.x === nx && other.y === ny);
        });
        if (validDirs.length > 0) {
            const [dx, dy] = validDirs[Math.floor(Math.random() * validDirs.length)];
            p.x += dx; p.y += dy;
            break;
        }
    }
}

function moveRookInMiniGame(tx, ty) {
    if (state !== 'MG_ROOK') return;
    const rook = pieces.find(p => p.id === 'rook_mg');
    if (!rook) return;
    if ((tx === rook.x || ty === rook.y) && !(tx === rook.x && ty === rook.y) && countBetween(rook.x, rook.y, tx, ty) === 0) {
        const picked = pieces.find(p => p.x === tx && p.y === ty && p.id !== 'rook_mg');
        rook.x = tx; rook.y = ty;

        if (picked) {
            pieces = pieces.filter(p => p.id !== picked.id);
            mgRookLoaded++;
            mgRookMoves = 0;
            if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, `🛞 上車！+1 (${mgRookLoaded})`, '#2ecc71');
            refillRookSoldiers();
            stepRookSoldiers();
        } else {
            mgRookMoves++;
            if (mgRookMoves >= 2) {
                mgRookMoves = 0;
                if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, '🔄 1名漢兵換位！', '#48dbfb');
                stepRookSoldiers();
            } else {
                const locked = pieces.find(p => p.id !== 'rook_mg' && (p.x === tx || p.y === ty) && countBetween(tx, ty, p.x, p.y) === 0);
                if (locked) {
                    document.getElementById('dialogue-text').innerText = '🔥【捉住漢兵！】趁現在直線衝過去接他上車！';
                }
            }
        }
        updateRookMiniGameHUD();
        renderPieces();
    }
}

function updateRookMiniGameLoop() {
    if (state !== 'MG_ROOK') { stopRookMiniGame(); return; }
    mgRookTick++;
    if (mgRookTick % 10 === 0) {
        mgRookTimeLeft--;
        updateRookMiniGameHUD();
        if (mgRookTimeLeft <= 0) { finishRookMiniGame(); return; }
    }
}

function finishRookMiniGame() {
    stopRookMiniGame(); state = 'MG_ROOK_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    const rank = mgRookLoaded >= 22 ? '🏆 神級奇襲（兵仙真傳！）' : (mgRookLoaded >= 14 ? '⚔️ 精銳盡出（大獲全勝！）' : '🛡️ 穩步集結（再接再厲！）');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:8px;">🛞 車之試煉・時間到！</h2>
        <div style="color:#feca57; font-weight:bold; margin-bottom:10px;">${rank}</div>
        <p style="color:#f0e6d2; line-height:1.8;">
            戰車在 1 分鐘內共暗藏了 <b style="color:#2ecc71; font-size:1.3rem;">${mgRookLoaded} 名</b> 漢軍精兵！<br>
            神兵天降，直取敵城！
        </p>
        <div style="margin-top:16px; display:flex; gap:10px; justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px; border-color:#f1c40f; color:#f1c40f;" onclick="startRookMiniGame()">🔄 再挑戰一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>
    `;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}