let mgHorseTimer = null, mgHorseTick = 0, mgHorseTimeLeft = 60;
let mgHorseMode = 'SOLO';
let mgHorseScore = { red: 0, black: 0 }, mgHorseTurns = 30, mgHorseTurnSide = 'red';
let mgHorseFire = { red: 3, black: 3 }, mgHorseFireActive = false;

function startHorseMiniGame() {
    stopHorseMiniGame();
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:8px;">🐎 馬之試煉：三軍未動，糧草先行</h2>
        <p style="color:#f0e6d2; font-size:0.9rem; line-height:1.7; margin-bottom:14px;">
            棋盤遍布 55% 糧草（🌾），騎馬走「日」字即可收割！<br>
            注意：緊貼上下左右的糧草會<b>絆住馬腿</b>，善用<b>「🔥 火攻錦囊」</b>燒草開路！
        </p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
            <button class="nav-btn" style="padding:10px 18px; font-size:0.95rem; border-color:#f1c40f; color:#f1c40f;" onclick="initHorseMatch('SOLO')">⏱️ 單人 60 秒計時</button>
            <button class="nav-btn" style="padding:10px 18px; font-size:0.95rem; border-color:#48dbfb; color:#48dbfb;" onclick="initHorseMatch('PVP')">⚔️ 1對1 雙人鬥多（各30回合）</button>
        </div>
        <button class="nav-btn" style="margin-top:14px; padding:6px 16px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
    `;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}

function stopHorseMiniGame() {
    if (mgHorseTimer) { clearInterval(mgHorseTimer); mgHorseTimer = null; }
    const fBtn = document.getElementById('mg-fire-btn');
    if (fBtn) fBtn.remove();
    document.querySelectorAll('.mg-fx').forEach(el => el.remove());
}

function initHorseMatch(mode) {
    stopHorseMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);

    state = 'MG_HORSE';
    mgHorseMode = mode; mgHorseTick = 0; mgHorseTimeLeft = 60;
    mgHorseScore = { red: 0, black: 0 }; mgHorseTurns = 30; mgHorseTurnSide = 'red';
    mgHorseFire = { red: 3, black: 3 }; mgHorseFireActive = false;

    boardWrapper.style.opacity = '1'; drawBoard(); initCells();

    pieces = [{ id: 'horse_red', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '漢騎', x: 2, y: 7 }];
    if (mode === 'PVP') {
        pieces.push({ id: 'horse_black', type: 'horse', side: 'black', avatar: '🦄', char: '馬', name: '楚騎', x: 6, y: 2 });
    }
    selectedPiece = pieces[0];
    refillHorseGrass(32);
    renderPieces();
    createFireBtn();
    updateHorseMiniGameHUD();

    document.getElementById('chapter-title').innerText = mode === 'SOLO' ? '🐎 馬之試煉：單人割草（60秒）' : '🐎 馬之試煉：雙人搶糧（30回合）';
    document.getElementById('speaker-name').innerText = '韓信（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「糧草決定三軍生死！走日字踏上草叢即可收割；若四面受阻，點擊上方【🔥 火攻錦囊】燒除絆馬草！」';
    document.getElementById('next-indicator').innerText = '● 每人自帶 3 次火攻錦囊';

    if (mode === 'SOLO') mgHorseTimer = setInterval(updateHorseMiniGameLoop, 100);
}

function refillHorseGrass(targetCount) {
    while (pieces.filter(p => p.type === 'grass').length < targetCount) {
        const rx = Math.floor(Math.random() * 9), ry = Math.floor(Math.random() * 10);
        if (!pieces.some(p => p.x === rx && p.y === ry)) {
            pieces.push({ id: 'gr_' + Date.now() + '_' + Math.random(), type: 'grass', side: 'obstacle', avatar: '🌾', char: '草', name: '糧草', x: rx, y: ry });
        }
    }
}

function createFireBtn() {
    let btn = document.getElementById('mg-fire-btn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'mg-fire-btn';
        btn.style.cssText = 'margin-top:4px;padding:3px 12px;background:#e74c3c;color:#fff;font-weight:bold;border:1px solid #f1c40f;border-radius:4px;cursor:pointer;font-size:0.82rem;';
        btn.onclick = toggleHorseFireMode;
        document.getElementById('header').appendChild(btn);
    }
    updateFireBtnText();
}

function updateFireBtnText() {
    const btn = document.getElementById('mg-fire-btn');
    if (!btn) return;
    const left = mgHorseFire[mgHorseTurnSide];
    btn.innerText = mgHorseFireActive ? '🔥 點擊棋盤上任意「糧草」放火燒除（再點取消）' : `🔥 火攻錦囊（剩 ${left} 次）`;
    btn.style.background = mgHorseFireActive ? '#f1c40f' : '#e74c3c';
    btn.style.color = mgHorseFireActive ? '#111' : '#fff';
}

function toggleHorseFireMode() {
    if (state !== 'MG_HORSE') return;
    if (mgHorseFire[mgHorseTurnSide] <= 0 && !mgHorseFireActive) {
        document.getElementById('dialogue-text').innerText = '⚠️ 火攻錦囊已用盡！請尋找空隙走日字突圍！';
        return;
    }
    mgHorseFireActive = !mgHorseFireActive;
    updateFireBtnText();
    renderPieces();
}
function updateHorseMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (!hint) return;
    if (mgHorseMode === 'SOLO') {
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgHorseTimeLeft}秒</b> ｜ 🌾 已收割：<b style="color:#2ecc71; font-size:1rem;">${mgHorseScore.red} 束</b>`;
    } else {
        const who = mgHorseTurnSide === 'red' ? '<b style="color:#ff6b6b;">紅方(漢騎)</b>' : '<b style="color:#a29bfe;">黑方(楚騎)</b>';
        hint.innerHTML = `輪到：${who}（剩 <b>${mgHorseTurns}</b> 回合）｜ 紅：<b style="color:#ff6b6b;">${mgHorseScore.red}</b> vs 黑：<b style="color:#a29bfe;">${mgHorseScore.black}</b>`;
    }
}

function showHorseMiniGameHints() {
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move', 'danger-zone'));
    if (mgHorseFireActive) {
        document.querySelectorAll('.cell').forEach(cell => {
            const cx = +cell.dataset.x, cy = +cell.dataset.y;
            if (pieces.some(p => p.x === cx && p.y === cy && p.type === 'grass')) cell.classList.add('danger-zone');
        });
        return;
    }
    const horse = pieces.find(p => p.type === 'horse' && p.side === mgHorseTurnSide);
    if (!horse) return;
    selectedPiece = horse;
    document.querySelectorAll('.cell').forEach(cell => {
        const cx = +cell.dataset.x, cy = +cell.dataset.y;
        const occ = pieces.find(p => p.x === cx && p.y === cy);
        if (occ && occ.type === 'horse') return;
        if (isValidHorse(horse.x, horse.y, cx, cy)) cell.classList.add('valid-move');
    });
}

function moveHorseInMiniGame(tx, ty) {
    if (state !== 'MG_HORSE') return;

    if (mgHorseFireActive) {
        const grass = pieces.find(p => p.x === tx && p.y === ty && p.type === 'grass');
        if (grass) {
            pieces = pieces.filter(p => p.id !== grass.id);
            mgHorseFire[mgHorseTurnSide]--;
            mgHorseFireActive = false;
            if (typeof playWarnSound === 'function') playWarnSound();
            if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, '🔥 火攻燒草！', '#ff9f43');
            updateFireBtnText();
            renderPieces();
        }
        return;
    }

    const horse = pieces.find(p => p.type === 'horse' && p.side === mgHorseTurnSide);
    if (!horse) return;
    const occ = pieces.find(p => p.x === tx && p.y === ty);
    if (occ && occ.type === 'horse') return;

    if (isValidHorse(horse.x, horse.y, tx, ty)) {
        horse.x = tx; horse.y = ty;
        if (occ && occ.type === 'grass') {
            pieces = pieces.filter(p => p.id !== occ.id);
            mgHorseScore[mgHorseTurnSide]++;
            if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, '🌾 收割 +1', '#2ecc71');
            refillHorseGrass(48);
        }

        if (mgHorseMode === 'PVP') {
            if (mgHorseTurnSide === 'red') { mgHorseTurnSide = 'black'; }
            else { mgHorseTurnSide = 'red'; mgHorseTurns--; }
            if (mgHorseTurns <= 0) { renderPieces(); finishHorseMiniGame(); return; }
            selectedPiece = pieces.find(p => p.type === 'horse' && p.side === mgHorseTurnSide);
            updateFireBtnText();
        }
        updateHorseMiniGameHUD();
        renderPieces();
    }
}

function updateHorseMiniGameLoop() {
    if (state !== 'MG_HORSE' || mgHorseMode !== 'SOLO') { stopHorseMiniGame(); return; }
    mgHorseTick++;
    if (mgHorseTick % 10 === 0) {
        mgHorseTimeLeft--;
        updateHorseMiniGameHUD();
        if (mgHorseTimeLeft <= 0) { finishHorseMiniGame(); return; }
    }
}

function finishHorseMiniGame() {
    stopHorseMiniGame(); state = 'MG_HORSE_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';

    if (mgHorseMode === 'SOLO') {
        const rank = mgHorseScore.red >= 24 ? '🏆 糧草充沛（兵仙神速！）' : (mgHorseScore.red >= 15 ? '⚔️ 滿載而歸（表現出色！）' : '🌾 穩步屯糧（善用火攻可更快！）');
        txt.innerHTML = `<h2 style="color:#f1c40f;">🐎 單人割草試煉結束！</h2><div style="color:#feca57;font-weight:bold;margin-bottom:8px;">${rank}</div><p style="color:#f0e6d2;line-height:1.8;">1 分鐘內共收割了 <b style="color:#2ecc71;font-size:1.3rem;">${mgHorseScore.red} 束</b> 糧草！</p>`;
    } else {
        const res = mgHorseScore.red > mgHorseScore.black ? '🏆 紅方（漢騎）獲勝！' : (mgHorseScore.black > mgHorseScore.red ? '🏆 黑方（楚騎）獲勝！' : '🤝 勢均力敵，平手！');
        txt.innerHTML = `<h2 style="color:#f1c40f;">🐎 雙人搶糧對決結束！</h2><div style="color:#feca57;font-size:1.1rem;font-weight:bold;margin-bottom:8px;">${res}</div><p style="color:#f0e6d2;line-height:1.8;">紅方（漢騎）：<b style="color:#ff6b6b;">${mgHorseScore.red} 束</b> VS 黑方（楚騎）：<b style="color:#a29bfe;">${mgHorseScore.black} 束</b></p>`;
    }

    txt.innerHTML += `<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;"><button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="startHorseMiniGame()">🔄 重新選擇模式</button><button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button></div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}
