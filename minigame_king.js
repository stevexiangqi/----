let mgKingTimer = null, mgKingTick = 0, mgKingTimeLeft = 60;
let mgKingSaved = 0, mgKingCasualties = 0, mgFallingSoldiers = [];
const MG_KING_MAX_LOSS = 5;

function startKingMiniGame() {
    stopKingMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);

    state = 'MG_KING';
    mgKingTick = 0; mgKingTimeLeft = 60;
    mgKingSaved = 0; mgKingCasualties = 0; mgFallingSoldiers = [];

    boardWrapper.style.opacity = '1';
    drawKingMiniGameBoard();
    initCells();

    pieces = [{ id: 'liu_mg', type: 'king', side: 'red', avatar: '👑', char: '帥', name: '劉邦', x: 4, y: 8 }];
    selectedPiece = pieces[0];
    renderPieces();

    document.getElementById('chapter-title').innerText = '👑 帥之試煉：暗度陳倉（60秒）';
    updateKingMiniGameHUD();
    document.getElementById('speaker-name').innerText = '劉邦（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「全軍正在翻越陳倉陡坡！快用【點擊格子】或【鍵盤方向鍵】在九宮內移動，接住躍下的將士！」';
    document.getElementById('next-indicator').innerText = '● 限時 60 秒・最多容許 5 名傷亡';

    mgKingTimer = setInterval(updateKingMiniGameLoop, 100);
}

function stopKingMiniGame() {
    if (mgKingTimer) { clearInterval(mgKingTimer); mgKingTimer = null; }
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function drawKingMiniGameBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 上方山坡背景 (y = 0 ~ 6)
    const grad = ctx.createLinearGradient(0, 0, 0, OFF + 6.5 * CELL);
    grad.addColorStop(0, '#4a3b2c'); grad.addColorStop(1, '#b88642');
    ctx.fillStyle = grad;
    ctx.fillRect(OFF + 2.5 * CELL, OFF - 10, 3 * CELL, 6.5 * CELL + 10);

    // 山坡 3 條滑道與高度線
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
    for (let c = 3; c <= 5; c++) {
        ctx.beginPath(); ctx.moveTo(OFF + c * CELL, OFF); ctx.lineTo(OFF + c * CELL, OFF + 6.5 * CELL); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let r = 0; r <= 6; r++) {
        ctx.beginPath(); ctx.moveTo(OFF + 2.5 * CELL, OFF + r * CELL); ctx.lineTo(OFF + 5.5 * CELL, OFF + r * CELL); ctx.stroke();
    }

    // 下方 3×3 九宮接應區 (x = 3~5, y = 7~9)
    ctx.fillStyle = 'rgba(184, 41, 47, 0.25)';
    ctx.fillRect(OFF + 3 * CELL, OFF + 7 * CELL, 2 * CELL, 2 * CELL);
    ctx.strokeStyle = '#3d2610'; ctx.lineWidth = 3;
    for (let r = 7; r <= 9; r++) { ctx.beginPath(); ctx.moveTo(OFF + 3 * CELL, OFF + r * CELL); ctx.lineTo(OFF + 5 * CELL, OFF + r * CELL); ctx.stroke(); }
    for (let c = 3; c <= 5; c++) { ctx.beginPath(); ctx.moveTo(OFF + c * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + c * CELL, OFF + 9 * CELL); ctx.stroke(); }

    ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(OFF + 3 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 5 * CELL, OFF + 9 * CELL);
    ctx.moveTo(OFF + 5 * CELL, OFF + 7 * CELL); ctx.lineTo(OFF + 3 * CELL, OFF + 9 * CELL); ctx.stroke();

    ctx.font = 'bold 16px "Microsoft JhengHei", serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffeaa7'; ctx.fillText('⛰️ 陳倉險坡（士兵躍下區）', OFF + 4 * CELL, OFF + 0.4 * CELL);
    ctx.fillStyle = '#3d2610'; ctx.fillText('⛺ 九宮接應陣（3×3）', OFF + 4 * CELL, OFF + 9.55 * CELL);
}
function updateKingMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgKingTimeLeft}秒</b> ｜ 🛡️ 接住：<b style="color:#2ecc71;">${mgKingSaved}人</b> ｜ 💔 傷亡：<b style="color:#ff4757;">${mgKingCasualties}/${MG_KING_MAX_LOSS}</b>`;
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
        const caught = mgFallingSoldiers.filter(s => s.x === tx && s.y === ty);
        if (caught.length > 0) {
            mgKingSaved += caught.length;
            mgFallingSoldiers = mgFallingSoldiers.filter(s => !(s.x === tx && s.y === ty));
            if (typeof playMoveSound === 'function') playMoveSound();
            showMgFloatingText(tx, ty, `🛡️ 接住了！+${caught.length}`, '#2ecc71');
            updateKingMiniGameHUD();
        }
        syncMiniGamePieces();
    }
}

function syncMiniGamePieces() {
    const liu = pieces.find(p => p.id === 'liu_mg');
    pieces = [liu, ...mgFallingSoldiers.map(s => ({ id: s.id, type: 'pawn', side: 'black', avatar: '🪂', char: `${s.targetY - 6}排`, name: '漢卒', x: s.x, y: s.y }))];
    renderPieces();
    document.querySelectorAll('.cell').forEach(cell => {
        const cx = +cell.dataset.x, cy = +cell.dataset.y;
        cell.style.boxShadow = mgFallingSoldiers.some(s => s.x === cx && s.targetY === cy) ? 'inset 0 0 10px 3px #f1c40f' : '';
    });
}

function updateKingMiniGameLoop() {
    if (state !== 'MG_KING') { stopKingMiniGame(); return; }
    mgKingTick++;

    if (mgKingTick % 10 === 0) {
        mgKingTimeLeft--; updateKingMiniGameHUD();
        if (mgKingTimeLeft <= 0) { finishKingMiniGame(true); return; }
    }

    const spawnInterval = mgKingTimeLeft > 40 ? 22 : (mgKingTimeLeft > 20 ? 16 : 11);
    if (mgKingTick % spawnInterval === 1) {
        mgFallingSoldiers.push({ id: 'sol_' + mgKingTick + '_' + Math.random(), x: 3 + Math.floor(Math.random() * 3), y: 0, targetY: 7 + Math.floor(Math.random() * 3) });
    }

    if (mgKingTick % (mgKingTimeLeft > 20 ? 5 : 4) === 0) {
        const liu = pieces.find(p => p.id === 'liu_mg'), nextList = [];
        for (const s of mgFallingSoldiers) {
            s.y++;
            if (liu && s.x === liu.x && s.y === liu.y) {
                mgKingSaved++; if (typeof playMoveSound === 'function') playMoveSound();
                showMgFloatingText(liu.x, liu.y, '🛡️ 穩穩接住！', '#2ecc71'); updateKingMiniGameHUD();
            } else if (s.y >= s.targetY) {
                mgKingCasualties++; if (typeof playWarnSound === 'function') playWarnSound();
                boardWrapper.classList.add('shake'); setTimeout(() => boardWrapper.classList.remove('shake'), 300);
                showMgFloatingText(s.x, s.targetY, '💔 摔傷！', '#ff4757'); updateKingMiniGameHUD();
                if (mgKingCasualties >= MG_KING_MAX_LOSS) { syncMiniGamePieces(); finishKingMiniGame(false); return; }
            } else nextList.push(s);
        }
        mgFallingSoldiers = nextList;
    }
    syncMiniGamePieces();
}

function finishKingMiniGame(isWin) {
    stopKingMiniGame(); state = 'MG_KING_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = isWin
        ? `<h2 style="color:#f1c40f;">🏆 暗度陳倉・試煉成功！</h2><p style="color:#f0e6d2;line-height:1.8;">劉邦在陳倉陡坡下成功接應了 <b style="color:#2ecc71;font-size:1.2rem;">${mgKingSaved} 名</b> 漢軍精銳！</p>`
        : `<h2 style="color:#ff4757;">💔 兵力折損過重・試煉失敗</h2><p style="color:#f0e6d2;line-height:1.8;">傷亡已達 ${MG_KING_MAX_LOSS} 人（接住 <b style="color:#f1c40f;">${mgKingSaved} 名</b>）！<br>提示：留意九宮格內的<b style="color:#f1c40f;">金色預警框</b>提前走位！</p>`;
    txt.innerHTML += `<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;"><button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="startKingMiniGame()">🔄 再挑戰一次</button><button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button></div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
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
    e.preventDefault(); moveKingInMiniGame(nx, ny);
});