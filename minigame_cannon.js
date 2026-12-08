let mgCannonTimer = null, mgCannonTick = 0, mgCannonTimeLeft = 90;
let mgCannonScore = 0, mgCannonMoves = 0;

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
            <p style="margin:4px 0;">💣 <b>炮車走位：</b>霹靂炮只能在<b>最底線左右橫移</b>，點擊底線空位即可移動瞄準。</p>
            <p style="margin:4px 0;">🪨 <b>隔架轟炸：</b>前方縱線必須<b>剛好隔 1 顆「炮架(🪨)」</b>，才能點擊轟毀敵方糧倉。</p>
            <p style="margin:4px 0;">🔄 <b>陣型重整：</b>每橫移 <b>2 步</b>或成功轟毀糧倉後，楚軍防線會重新洗牌。</p>
            <p style="margin:4px 0;">🎯 <b>得分目標：</b>限時 <b>90 秒</b>，轟毀 <b>🏯大糧倉(+30分)</b>、<b>⛺小糧倉(+10分)</b>。</p>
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
    mgCannonTick = 0; mgCannonTimeLeft = 90; mgCannonScore = 0; mgCannonMoves = 0;
    boardWrapper.style.opacity = '1'; drawBoard(); initCells(); generateCannonBoard(4);
    document.getElementById('chapter-title').innerText = '💣 炮之試煉：霹靂轟倉（90秒）';
    document.getElementById('speaker-name').innerText = '張良（仕）';
    document.getElementById('speaker-name').style.color = '#48dbfb';
    document.getElementById('dialogue-text').innerText = '「投石車只在底線巡弋！找出前方【剛好隔 1 個炮架】的路線，優先轟毀 🏯大糧倉(+30)！每移動 2 步或吃子後陣型將重整！」';
    document.getElementById('next-indicator').innerText = '● 限時 90 秒・大糧倉 +30 分 / 小糧倉 +10 分';
    mgCannonTimer = setInterval(updateCannonMiniGameLoop, 100);
}

function stopCannonMiniGame() {
    if (mgCannonTimer) { clearInterval(mgCannonTimer); mgCannonTimer = null; }
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function generateCannonBoard(preferredX) {
    const cx = preferredX !== undefined ? preferredX : 4;
    pieces = [{ id: 'cannon_mg', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '霹靂炮', x: cx, y: 9 }];
    selectedPiece = pieces[0];
    const used = new Set([`${cx},9`]);
    const bigCol = Math.floor(Math.random() * 9);
    const bigRow = Math.floor(Math.random() * 3);
    pieces.push({ id: 'granary_big_' + Math.random(), type: 'king', side: 'black', avatar: '🏯', char: '大倉', name: '楚軍大糧倉(+30分)', pts: 30, x: bigCol, y: bigRow });
    used.add(`${bigCol},${bigRow}`);
    if (bigRow + 1 <= 7) {
        const mountRow = bigRow + 1 + Math.floor(Math.random() * (8 - bigRow));
        pieces.push({ id: 'mount_guaranteed_' + Math.random(), type: 'advisor', side: 'black', avatar: '🪨', char: '炮架', name: '山石炮架', isMount: true, x: bigCol, y: mountRow });
        used.add(`${bigCol},${mountRow}`);
    }
    let smallAdded = 0;
    while (smallAdded < 6) {
        const sx = Math.floor(Math.random() * 9), sy = Math.floor(Math.random() * 6);
        if (!used.has(`${sx},${sy}`)) {
            used.add(`${sx},${sy}`);
            pieces.push({ id: 'granary_sm_' + smallAdded + '_' + Math.random(), type: 'pawn', side: 'black', avatar: '⛺', char: '小倉', name: '小糧倉(+10分)', pts: 10, x: sx, y: sy });
            smallAdded++;
        }
    }
    let mountAdded = 0;
    while (mountAdded < 13) {
        const mx = Math.floor(Math.random() * 9), my = 1 + Math.floor(Math.random() * 8);
        if (!used.has(`${mx},${my}`)) {
            used.add(`${mx},${my}`);
            pieces.push({ id: 'mount_' + mountAdded + '_' + Math.random(), type: 'advisor', side: 'black', avatar: '🪨', char: '炮架', name: '山石炮架', isMount: true, x: mx, y: my });
            mountAdded++;
        }
    }
    drawBoard(); renderPieces(); updateCannonMiniGameHUD();
}

function updateCannonMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        const remMoves = 2 - (mgCannonMoves % 2);
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgCannonTimeLeft}秒</b> ｜ 🔥 戰果：<b style="color:#2ecc71;">${mgCannonScore}分</b> ｜ 🔄 距陣型重整：<b style="color:#48dbfb;">${remMoves} 步</b>`;
    }
}

function moveCannonInMiniGame(tx, ty) {
    if (state !== 'MG_CANNON') return;
    const cannon = pieces.find(p => p.id === 'cannon_mg');
    if (!cannon) return;
    const targetPiece = getPieceAt(tx, ty);
    if (!targetPiece && ty === 9 && tx !== cannon.x) {
        cannon.x = tx; mgCannonMoves++; playMoveSound();
        if (mgCannonMoves % 2 === 0) {
            showMgFloatingText(tx, 9, '🔄 移滿2步，楚軍陣型重整！', '#48dbfb');
            generateCannonBoard(tx);
        } else { renderPieces(); updateCannonMiniGameHUD(); }
        return;
    }
    if (targetPiece && targetPiece.side === 'black' && !targetPiece.isMount && tx === cannon.x && ty < 9) {
        let between = 0;
        for (let y = ty + 1; y < 9; y++) { if (getPieceAt(tx, y)) between++; }
        if (between === 1) {
            const pts = targetPiece.pts || 10;
            mgCannonScore += pts; mgCannonMoves = 0;
            playCaptureSound(); boardWrapper.classList.add('shake');
            setTimeout(() => boardWrapper.classList.remove('shake'), 250);
            showMgFloatingText(tx, ty, pts >= 30 ? '💥 轟毀大糧倉！+30分' : '🔥 轟毀小糧倉！+10分', pts >= 30 ? '#f1c40f' : '#2ecc71');
            generateCannonBoard(cannon.x);
        } else {
            playWarnSound();
            showMgFloatingText(tx, ty, between === 0 ? '❌ 缺少炮架！' : `❌ 隔了 ${between} 顆棋子！`, '#ff4757');
        }
    } else if (targetPiece && targetPiece.isMount) {
        playWarnSound();
        showMgFloatingText(tx, ty, '🪨 這是炮架，請點後方的糧倉！', '#f1c40f');
    } else { playWarnSound(); }
}

function updateCannonMiniGameLoop() {
    if (state !== 'MG_CANNON') { stopCannonMiniGame(); return; }
    mgCannonTick++;
    if (mgCannonTick % 10 === 0) {
        mgCannonTimeLeft--; updateCannonMiniGameHUD();
        if (mgCannonTimeLeft <= 0) finishCannonMiniGame();
    }
}

function finishCannonMiniGame() {
    stopCannonMiniGame(); state = 'MG_CANNON_END';
    let rank = mgCannonScore >= 240 ? '神機妙算・霹靂炮神' : (mgCannonScore >= 140 ? '百發百中・神炮都尉' : '初試啼聲・投石新兵');
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `<h2 style="color:#f1c40f;">💣 霹靂轟倉・試煉結算</h2>
        <p style="color:#f0e6d2;line-height:1.9;">90 秒內共轟出 <b style="color:#2ecc71;font-size:1.3rem;">${mgCannonScore} 分</b> 戰果！<br>獲得稱號：<b style="color:#48dbfb;">【${rank}】</b></p>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="beginCannonMiniGameLoop()">🔄 再轟一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}
