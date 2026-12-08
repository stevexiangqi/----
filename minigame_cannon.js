let mgCannonTimer = null, mgCannonTick = 0, mgCannonTimeLeft = 90;
let mgCannonScore = 0, mgCannonShots = 0, mgCannonMoves = 0;

function startCannonMiniGame() {
    stopCannonMiniGame();
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);
    state = 'MG_CANNON_INTRO';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text'), sb = document.getElementById('start-btn');
    if (sb) sb.style.display = 'none';
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:12px;">💣 炮之試煉：霹靂轟倉</h2>
        <div style="text-align:left; display:inline-block; color:#f0e6d2; line-height:1.8; font-size:0.95rem; background:rgba(0,0,0,0.4); padding:14px 18px; border-radius:8px; border:1px solid #8c6239;">
            <p style="margin:4px 0;">💣 <b>隨機登場：</b>霹靂炮會隨機出現在<b>最底線任一格</b>，點擊底線空位即可移動。</p>
            <p style="margin:4px 0;">🪨 <b>隔架轟炸：</b>己方陣地（第 2～5 排）每列有 <b>0～2 個炮架</b>，移到<b>剛好隔 1 個炮架</b>的直線即可開炮。</p>
            <p style="margin:4px 0;">🔄 <b>兩回合刷新：</b>必須在 <b>2 個移動回合內</b>成功開炮得分；若<b>得分</b>或<b>滿 2 回合未吃棋</b>，地圖將立刻刷新！</p>
            <p style="margin:4px 0;">🎯 <b>得分目標：</b>限時 <b>90 秒</b>，轟毀過河後的 6 個敵軍（<b>🏯大糧倉+30分</b> / <b>⛺小糧倉+10分</b>）。</p>
        </div>
        <div style="margin-top:18px; display:flex; gap:12px; justify-content:center;">
            <button class="nav-btn" style="padding:10px 24px; border-color:#f1c40f; color:#f1c40f; font-weight:bold;" onclick="beginCannonMiniGameLoop()">⚔️ 開始挑戰</button>
            <button class="nav-btn" style="padding:10px 18px;" onclick="showGrandFinale()">🔙 返回大廳</button>
        </div>`;
    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 30);
}

function beginCannonMiniGameLoop() {
    stopCannonMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    state = 'MG_CANNON';
    mgCannonTick = 0; mgCannonTimeLeft = 90; mgCannonScore = 0; mgCannonShots = 0; mgCannonMoves = 0;
    boardWrapper.style.opacity = '1'; drawBoard(); initCells(); generateCannonBoard();
    document.getElementById('chapter-title').innerText = '💣 炮之試煉：霹靂轟倉（90秒）';
    document.getElementById('speaker-name').innerText = '張良（仕）';
    document.getElementById('speaker-name').style.color = '#48dbfb';
    document.getElementById('dialogue-text').innerText = '「炮車已隨機就位！請在 2 個移動回合內，移到【剛好隔 1 個炮架】的直線轟毀對岸敵軍！」';
    document.getElementById('next-indicator').innerText = '● 限時 90 秒・大糧倉 +30 分 / 小糧倉 +10 分';
    mgCannonTimer = setInterval(updateCannonMiniGameLoop, 100);
}

function stopCannonMiniGame() {
    if (mgCannonTimer) { clearInterval(mgCannonTimer); mgCannonTimer = null; }
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function generateCannonBoard() {
    mgCannonMoves = 0;
    // 炮隨機出現在底線（y=9）的任一縱線（0~8）
    const cx = Math.floor(Math.random() * 9);
    pieces = [{ id: 'cannon_mg', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '霹靂炮', x: cx, y: 9 }];
    selectedPiece = pieces[0];
    const used = new Set([`${cx},9`]);

    // 過河後第 6~10 橫行（y = 0~4）隨機出現合共 6 個目標敵軍（1大糧倉 + 5小糧倉）
    const bigCol = Math.floor(Math.random() * 9);
    const bigRow = Math.floor(Math.random() * 3); // y = 0~2
    pieces.push({ id: 'granary_big_' + Math.random(), type: 'king', side: 'black', avatar: '🏯', char: '大倉', name: '楚軍大糧倉(+30分)', pts: 30, x: bigCol, y: bigRow });
    used.add(`${bigCol},${bigRow}`);

    let smallAdded = 0;
    while (smallAdded < 5) {
        const sx = Math.floor(Math.random() * 9), sy = Math.floor(Math.random() * 5);
        if (!used.has(`${sx},${sy}`)) {
            used.add(`${sx},${sy}`);
            pieces.push({ id: 'granary_sm_' + smallAdded + '_' + Math.random(), type: 'pawn', side: 'black', avatar: '⛺', char: '小倉', name: '小糧倉(+10分)', pts: 10, x: sx, y: sy });
            smallAdded++;
        }
    }

    // 第 2~5 橫行（y = 5~8）每列隨機出現 0~2 個炮架
    for (let col = 0; col < 9; col++) {
        const count = (col === bigCol) ? 1 : Math.floor(Math.random() * 3); // 大糧倉列保證有 1 個炮架
        const rows = [5, 6, 7, 8].sort(() => Math.random() - 0.5);
        for (let i = 0; i < count; i++) {
            const my = rows[i];
            pieces.push({ id: `mount_${col}_${my}_${Math.random()}`, type: 'advisor', side: 'black', avatar: '🪨', char: '炮架', name: '山石炮架', isMount: true, x: col, y: my });
        }
    }

    drawBoard(); renderPieces(); updateCannonMiniGameHUD();
}

function updateCannonMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        const remMoves = 2 - mgCannonMoves;
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgCannonTimeLeft}秒</b> ｜ 🔥 戰果：<b style="color:#2ecc71;">${mgCannonScore}分</b> ｜ 🔄 剩餘步數：<b style="color:#48dbfb;">${remMoves} 步</b>`;
    }
}

function moveCannonInMiniGame(tx, ty) {
    if (state !== 'MG_CANNON') return;
    const cannon = pieces.find(p => p.id === 'cannon_mg');
    if (!cannon) return;
    const targetPiece = getPieceAt(tx, ty);

    // 1. 玩家在底線移動炮台
    if (!targetPiece && ty === 9 && tx !== cannon.x) {
        cannon.x = tx;
        mgCannonMoves++;
        playMoveSound();

        // 若滿 2 個回合仍未吃棋，立即刷新地圖
        if (mgCannonMoves >= 2) {
            showMgFloatingText(tx, 9, '🔄 2回合未吃棋，地圖刷新！', '#48dbfb');
            generateCannonBoard();
        } else {
            renderPieces();
            updateCannonMiniGameHUD();
        }
        return;
    }

    // 2. 點擊過河敵軍開炮
    if (targetPiece && targetPiece.side === 'black' && !targetPiece.isMount && tx === cannon.x && ty < 9) {
        let between = 0;
        for (let y = ty + 1; y < 9; y++) {
            if (getPieceAt(tx, y)) between++;
        }
        if (between === 1) {
            const pts = targetPiece.pts || 10;
            mgCannonScore += pts;
            mgCannonShots++;
            playCaptureSound();
            boardWrapper.classList.add('shake');
            setTimeout(() => boardWrapper.classList.remove('shake'), 250);
            showMgFloatingText(tx, ty, pts >= 30 ? '💥 轟毀大糧倉！+30分' : '🔥 轟毀小糧倉！+10分', pts >= 30 ? '#f1c40f' : '#2ecc71');
            // 得分後立即刷新地圖
            generateCannonBoard();
        } else {
            playWarnSound();
            showMgFloatingText(tx, ty, between === 0 ? '❌ 缺少炮架！' : `❌ 隔了 ${between} 顆棋子！`, '#ff4757');
        }
    } else if (targetPiece && targetPiece.isMount) {
        playWarnSound();
        showMgFloatingText(tx, ty, '🪨 這是炮架，請點後方的敵軍！', '#f1c40f');
    } else {
        playWarnSound();
    }
}

function updateCannonMiniGameLoop() {
    if (state !== 'MG_CANNON') { stopCannonMiniGame(); return; }
    mgCannonTick++;
    if (mgCannonTick % 10 === 0) {
        mgCannonTimeLeft--;
        updateCannonMiniGameHUD();
        if (mgCannonTimeLeft <= 0) finishCannonMiniGame();
    }
}

function finishCannonMiniGame() {
    stopCannonMiniGame(); state = 'MG_CANNON_END';
    let rank = mgCannonScore >= 200 ? '神機妙算・霹靂炮神' : (mgCannonScore >= 120 ? '百發百中・神炮都尉' : '初試啼聲・投石新兵');
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `<h2 style="color:#f1c40f;">💣 霹靂轟倉・試煉結算</h2>
        <p style="color:#f0e6d2;line-height:1.9;">90 秒內共擊毀 <b style="color:#48dbfb;">${mgCannonShots} 座</b> 敵軍目標，轟出 <b style="color:#2ecc71;font-size:1.3rem;">${mgCannonScore} 分</b> 戰果！<br>獲得稱號：<b style="color:#48dbfb;">【${rank}】</b></p>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="beginCannonMiniGameLoop()">🔄 再轟一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}
