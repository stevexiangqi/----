let mgCannonTimer = null, mgCannonTick = 0, mgCannonTimeLeft = 90;
let mgCannonScore = 0, mgCannonMoves = 0;

function startCannonMiniGame() {
    stopCannonMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);

    state = 'MG_CANNON';
    mgCannonTick = 0; mgCannonTimeLeft = 90;
    mgCannonScore = 0; mgCannonMoves = 0;

    boardWrapper.style.opacity = '1';
    drawBoard();
    initCells();
    generateCannonBoard(4);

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

// 生成底線炮、4~6座大小糧倉（最後2排）、以及 0~2 個隨機炮架（確保必有可轟目標）
function generateCannonBoard(keepCannonX) {
    const cx = (typeof keepCannonX === 'number') ? keepCannonX : Math.floor(Math.random() * 9);
    pieces = [{ id: 'cannon_mg', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '霹靂炮', x: cx, y: 9 }];

    // 1. 在最後 2 排 (y = 0, 1) 隨機生成 4~6 個大小糧倉
    const granaryCount = 4 + Math.floor(Math.random() * 3);
    const granaryCols = [];
    while (pieces.filter(p => p.side === 'black').length < granaryCount) {
        const gx = Math.floor(Math.random() * 9);
        const gy = Math.floor(Math.random() * 2); // 0 或 1 排
        if (!pieces.some(p => p.x === gx && p.y === gy)) {
            const isBig = Math.random() < 0.38;
            pieces.push({
                id: 'grn_' + gx + '_' + gy, type: 'pawn', side: 'black',
                avatar: isBig ? '🏯' : '⛺', char: isBig ? '30' : '10',
                name: isBig ? '大糧倉' : '小糧倉', x: gx, y: gy, points: isBig ? 30 : 10
            });
            if (!granaryCols.includes(gx)) granaryCols.push(gx);
        }
    }

    // 2. 在每條縱線 (y = 3~7) 隨機生成 0~2 個炮架
    const guaranteedCol = granaryCols[Math.floor(Math.random() * granaryCols.length)];
    for (let col = 0; col < 9; col++) {
        // 確保至少有一條有糧倉的縱線「剛好只有 1 個炮架」（扣除可能並排的雙糧倉影響）
        const granariesInCol = pieces.filter(p => p.x === col && p.side === 'black').sort((a, b) => b.y - a.y);
        let mountCount = Math.floor(Math.random() * 3); // 0, 1, 或 2
        if (col === guaranteedCol) mountCount = 1;

        for (let m = 0; m < mountCount; m++) {
            let my, tries = 0;
            do {
                my = 3 + Math.floor(Math.random() * 5); // y = 3 ~ 7
                tries++;
            } while (pieces.some(p => p.x === col && p.y === my) && tries < 20);

            if (tries < 20) {
                pieces.push({
                    id: 'mnt_' + col + '_' + m, type: 'obstacle', side: 'obstacle',
                    avatar: '🪨', char: '架', name: '炮架', x: col, y: my
                });
            }
        }
    }
    selectedPiece = pieces[0];
    updateCannonMiniGameHUD();
    renderPieces();
}
function updateCannonMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgCannonTimeLeft}秒</b> ｜ 🏆 戰功：<b style="color:#2ecc71; font-size:1rem;">${mgCannonScore} 分</b> ｜ 🔄 距重整：<b style="color:#48dbfb;">${2 - mgCannonMoves} 步</b>`;
    }
}

function showCannonMiniGameHints() {
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move', 'danger-zone'));
    const cannon = pieces.find(p => p.id === 'cannon_mg');
    if (!cannon) return;

    document.querySelectorAll('.cell').forEach(cell => {
        const cx = +cell.dataset.x, cy = +cell.dataset.y;
        // 1. 底線 (y=9) 任意空位皆可橫移
        if (cy === 9 && cx !== cannon.x) cell.classList.add('valid-move');
        // 2. 同一直線上，隔剛好 1 個炮架的糧倉可開炮轟炸！
        if (cx === cannon.x && (cy === 0 || cy === 1)) {
            const target = pieces.find(p => p.x === cx && p.y === cy && p.side === 'black');
            if (target && countBetween(cannon.x, 9, cx, cy) === 1) cell.classList.add('valid-move');
        }
    });
}

function moveCannonInMiniGame(tx, ty) {
    if (state !== 'MG_CANNON') return;
    const cannon = pieces.find(p => p.id === 'cannon_mg');
    if (!cannon) return;

    // 情況 A：點擊同一直線上可轟炸的糧倉（隔 1 個炮架）
    if (tx === cannon.x && (ty === 0 || ty === 1)) {
        const target = pieces.find(p => p.x === tx && p.y === ty && p.side === 'black');
        if (target && countBetween(cannon.x, 9, tx, ty) === 1) {
            mgCannonScore += target.points;
            mgCannonMoves = 0;
            if (typeof playCaptureSound === 'function') playCaptureSound();
            if (typeof showMgFloatingText === 'function') {
                showMgFloatingText(tx, ty, `💥 轟毀${target.name} +${target.points}！`, target.points >= 30 ? '#f1c40f' : '#2ecc71');
            }
            // 吃子後立刻在底線重新生成一隻炮並刷新陣型
            generateCannonBoard();
            return;
        }
    }

    // 情況 B：在底線 (y = 9) 橫向移動瞄準
    if (ty === 9 && tx !== cannon.x) {
        cannon.x = tx;
        mgCannonMoves++;
        if (mgCannonMoves >= 2) {
            mgCannonMoves = 0;
            if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, 9, '🔄 楚軍重整防線！', '#48dbfb');
            generateCannonBoard(tx);
            return;
        }
        updateCannonMiniGameHUD();
        renderPieces();

        // 若移動後正好鎖定可轟炸目標，給予「捉」提示
        const locked = pieces.find(p => p.x === tx && p.side === 'black' && countBetween(tx, 9, p.x, p.y) === 1);
        if (locked) {
            document.getElementById('dialogue-text').innerText = `🔥【鎖定${locked.name}！】已形成隔架瞄準，點擊上方綠色目標立即開炮！`;
        }
    }
}

function updateCannonMiniGameLoop() {
    if (state !== 'MG_CANNON') { stopCannonMiniGame(); return; }
    mgCannonTick++;
    if (mgCannonTick % 10 === 0) {
        mgCannonTimeLeft--;
        updateCannonMiniGameHUD();
        if (mgCannonTimeLeft <= 0) { finishCannonMiniGame(); return; }
    }
}

function finishCannonMiniGame() {
    stopCannonMiniGame(); state = 'MG_CANNON_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    const rank = mgCannonScore >= 240 ? '🏆 霹靂神機（百發百中！）' : (mgCannonScore >= 130 ? '⚔️ 砲火連天（戰功卓著！）' : '💣 穩健試射（多瞄準🏯大糧倉可拿高分！）');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:8px;">💣 炮之試煉・時間到！</h2>
        <div style="color:#feca57; font-weight:bold; margin-bottom:10px;">${rank}</div>
        <p style="color:#f0e6d2; line-height:1.8;">
            投石車在 90 秒內共轟出 <b style="color:#2ecc71; font-size:1.35rem;">${mgCannonScore} 分</b> 輝煌戰功！<br>
            楚軍糧草盡毀，軍心大亂！
        </p>
        <div style="margin-top:16px; display:flex; gap:10px; justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px; border-color:#f1c40f; color:#f1c40f;" onclick="startCannonMiniGame()">🔄 再轟一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>
    `;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}