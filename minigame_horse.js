let mgHorseTimer = null, mgHorseTick = 0, mgHorseTimeLeft = 60;
let mgHorseMode = 'SOLO', mgHorseTurn = 'red', mgHorseTurns = 30;
let mgHorseFire = { red: 3, black: 3 }, mgHorseFireMode = false;
let mgHorseScore = { red: 0, black: 0 };

// 動態注入樣式：在馬之試煉期間徹底隱藏所有紅圈、紅框與吃子提示紅環
function ensureHorseCleanStyle() {
    if (document.getElementById('mg-horse-clean-css')) return;
    const style = document.createElement('style');
    style.id = 'mg-horse-clean-css';
    style.innerHTML = `
        .mg-grass-piece {
            border: 2px solid #27ae60 !important;
            background: rgba(232, 248, 245, 0.92) !important;
            box-shadow: none !important;
            outline: none !important;
        }
        .mg-grass-piece::before,
        .mg-grass-piece::after {
            display: none !important;
            content: none !important;
            border: none !important;
            box-shadow: none !important;
        }
        body.mg-horse-active .cell.capture,
        body.mg-horse-active .cell.valid-capture,
        body.mg-horse-active .capture-ring,
        body.mg-horse-active .move-hint.capture {
            border-color: rgba(46, 204, 113, 0.5) !important;
            box-shadow: none !important;
            background: transparent !important;
        }
    `;
    document.head.appendChild(style);
}

function startHorseMiniGame() {
    stopHorseMiniGame();
    ensureHorseCleanStyle();
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:12px;">🐎 馬之試煉：三軍未動，糧草先行</h2>
        <div style="text-align:left; display:inline-block; color:#f0e6d2; line-height:1.8; font-size:0.95rem; background:rgba(0,0,0,0.4); padding:14px 18px; border-radius:8px; border:1px solid #8c6239;">
            <p style="margin:4px 0;">🐎 <b>走日收割：</b>依象棋規則走<b>「日」字</b>，踏上鮮草（🍀）即可收割得分。</p>
            <p style="margin:4px 0;">⚠️ <b>絆馬腿規則：</b>緊貼上下左右的鮮草會<b>擋住去路</b>，走位前務必留意！</p>
            <p style="margin:4px 0;">🔥 <b>火攻錦囊：</b>每人自帶 <b>3 次</b>火攻，點擊棋盤上方按鈕可燒除任意鮮草開路。</p>
            <p style="margin:4px 0;">🎯 <b>勝負條件：</b>單人限時 <b>60 秒</b>拼高分；雙人則各走 <b>30 回合</b>比誰糧草多。</p>
        </div>
        <div style="margin-top:16px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
            <button class="nav-btn" style="padding:10px 18px; font-size:0.95rem; border-color:#f1c40f; color:#f1c40f; font-weight:bold;" onclick="initHorseMatch('SOLO')">⏱️ 單人 60 秒計時</button>
            <button class="nav-btn" style="padding:10px 18px; font-size:0.95rem; border-color:#48dbfb; color:#48dbfb; font-weight:bold;" onclick="initHorseMatch('PVP')">⚔️ 1對1 雙人鬥多</button>
        </div>
        <button class="nav-btn" style="margin-top:12px; padding:6px 16px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
    `;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 30);
}

function initHorseMatch(mode) {
    stopHorseMiniGame();
    ensureHorseCleanStyle();
    document.body.classList.add('mg-horse-active');
    mgHorseMode = mode; mgHorseTurn = 'red'; mgHorseTimeLeft = 60;
    mgHorseTurns = 30; mgHorseFire = { red: 3, black: 3 }; mgHorseFireMode = false;
    mgHorseScore = { red: 0, black: 0 }; mgHorseTick = 0;
    document.getElementById('blackout-overlay').style.display = 'none';
    state = 'MG_HORSE'; boardWrapper.style.opacity = '1'; drawBoard(); initCells();

    pieces = [{ id: 'horse_red', type: 'horse', side: 'red', avatar: '🐎', char: '馬', name: '漢軍輕騎', x: 1, y: 7 }];
    if (mode === 'PVP') {
        pieces.push({ id: 'horse_black', type: 'horse', side: 'black', avatar: '🐴', char: '馬', name: '楚軍驃騎', x: 7, y: 2 });
    }
    refillHorseGrass(32);
    selectedPiece = pieces.find(p => p.side === 'red');
    renderHorsePiecesClean(); createHorseFireBtn(); updateHorseMiniGameHUD();

    document.getElementById('chapter-title').innerText = mode === 'SOLO' ? '🐎 馬之試煉：單人搶糧（60秒）' : '🐎 馬之試煉：雙雄爭糧（1v1）';
    document.getElementById('speaker-name').innerText = '韓信（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = mode === 'SOLO'
        ? '「緊貼戰馬上下左右的鮮草（🍀）會【絆馬腿】！無路可走時，可點擊棋盤上方的【🔥火攻開路】燒掉一格障礙！」'
        : '「紅方先攻！注意上下左右的鮮草（🍀）會【絆馬腿】，善用每人 3 次的【🔥火攻開路】搶佔先機！」';
    document.getElementById('next-indicator').innerText = mode === 'SOLO' ? '● 限時 60 秒・自帶 3 次火攻' : '● 各走 30 回合・多者為勝';

    if (mode === 'SOLO') mgHorseTimer = setInterval(updateHorseMiniGameLoop, 100);
}

function stopHorseMiniGame() {
    if (mgHorseTimer) { clearInterval(mgHorseTimer); mgHorseTimer = null; }
    document.body.classList.remove('mg-horse-active');
    document.querySelectorAll('.mg-fx, #horse-fire-bar').forEach(el => el.remove());
}

function createHorseFireBtn() {
    const old = document.getElementById('horse-fire-bar');
    if (old) old.remove();
    const bar = document.createElement('div');
    bar.id = 'horse-fire-bar';
    bar.style.cssText = 'width:100%; display:flex; justify-content:center; margin:4px 0 6px 0; z-index:45;';

    const btn = document.createElement('button');
    btn.id = 'horse-fire-btn'; btn.className = 'nav-btn';
    btn.style.cssText = 'background:rgba(192,57,43,0.92); border-color:#f1c40f; color:#fff; padding:5px 16px; font-size:0.85rem; font-weight:bold; box-shadow:0 2px 6px rgba(0,0,0,0.4);';
    btn.onclick = () => {
        if (state !== 'MG_HORSE') return;
        const side = mgHorseMode === 'SOLO' ? 'red' : mgHorseTurn;
        if (mgHorseFire[side] <= 0) { playWarnSound(); return; }
        mgHorseFireMode = !mgHorseFireMode;
        updateHorseFireBtn();
    };
    bar.appendChild(btn);
    boardWrapper.parentNode.insertBefore(bar, boardWrapper);
    updateHorseFireBtn();
}

function updateHorseFireBtn() {
    const btn = document.getElementById('horse-fire-btn');
    if (!btn) return;
    const side = mgHorseMode === 'SOLO' ? 'red' : mgHorseTurn;
    const left = mgHorseFire[side];
    btn.innerText = mgHorseFireMode ? '🔥 請點擊棋盤上的鮮草燒除 (點此取消)' : `🔥 火攻開路（剩餘 ${left} 次）`;
    btn.style.background = mgHorseFireMode ? '#e67e22' : (left > 0 ? 'rgba(192,57,43,0.92)' : 'rgba(80,80,80,0.8)');
}
function refillHorseGrass(targetCount) {
    let current = pieces.filter(p => p.isGrass).length;
    let attempts = 0;
    while (current < targetCount && attempts < 200) {
        attempts++;
        const gx = Math.floor(Math.random() * 9), gy = Math.floor(Math.random() * 10);
        if (!getPieceAt(gx, gy)) {
            pieces.push({ id: 'grass_' + Date.now() + '_' + Math.random(), type: 'pawn', side: 'black', avatar: '🍀', char: '草', name: '鮮美牧草', isGrass: true, x: gx, y: gy });
            current++;
        }
    }
}

function renderHorsePiecesClean() {
    renderPieces();
    pieces.forEach(p => {
        if (p.isGrass) {
            const dom = document.getElementById('piece-' + p.id);
            if (dom) dom.classList.add('mg-grass-piece');
        }
    });
    // 清除棋盤格子上所有可能的紅色吃子提示圈
    document.querySelectorAll('.cell').forEach(c => {
        c.style.boxShadow = 'none';
        c.style.borderColor = '';
    });
}

function updateHorseMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (!hint) return;
    if (mgHorseMode === 'SOLO') {
        hint.innerHTML = `⏳ 剩餘：<b style="color:#f1c40f;">${mgHorseTimeLeft}秒</b> ｜ 🍀 糧草：<b style="color:#2ecc71;">${mgHorseScore.red}束</b>`;
    } else {
        const turnTxt = mgHorseTurn === 'red' ? '<b style="color:#ff4757;">紅馬回合</b>' : '<b style="color:#48dbfb;">黑馬回合</b>';
        hint.innerHTML = `${turnTxt} (剩${mgHorseTurns}輪) ｜ 🔴 紅：<b style="color:#ff4757;">${mgHorseScore.red}</b> ｜ 🔵 黑：<b style="color:#48dbfb;">${mgHorseScore.black}</b>`;
    }
}

function moveHorseInMiniGame(tx, ty) {
    if (state !== 'MG_HORSE') return;
    const side = mgHorseMode === 'SOLO' ? 'red' : mgHorseTurn;
    const targetPiece = getPieceAt(tx, ty);

    if (mgHorseFireMode) {
        if (targetPiece && targetPiece.isGrass) {
            pieces = pieces.filter(p => p.id !== targetPiece.id);
            mgHorseFire[side]--; mgHorseFireMode = false;
            playCaptureSound(); showMgFloatingText(tx, ty, '🔥 火燒開路！', '#e67e22');
            renderHorsePiecesClean(); updateHorseFireBtn();
        } else { playWarnSound(); }
        return;
    }

    const horse = pieces.find(p => p.side === side && !p.isGrass);
    if (!horse) return;
    if (targetPiece && !targetPiece.isGrass) { playWarnSound(); return; }

    const dx = tx - horse.x, dy = ty - horse.y;
    if ((Math.abs(dx) === 2 && Math.abs(dy) === 1) || (Math.abs(dx) === 1 && Math.abs(dy) === 2)) {
        const legX = horse.x + (Math.abs(dx) === 2 ? dx / 2 : 0);
        const legY = horse.y + (Math.abs(dy) === 2 ? dy / 2 : 0);
        if (getPieceAt(legX, legY)) {
            playWarnSound();
            showMgFloatingText(legX, legY, '⚠️ 絆馬腿！', '#ff4757');
            return;
        }
        horse.x = tx; horse.y = ty;
        if (targetPiece && targetPiece.isGrass) {
            pieces = pieces.filter(p => p.id !== targetPiece.id);
            mgHorseScore[side]++;
            playCaptureSound();
            showMgFloatingText(tx, ty, '🍀 +1 糧草', '#2ecc71');
            refillHorseGrass(32);
        } else { playMoveSound(); }

        if (mgHorseMode === 'PVP') {
            if (mgHorseTurn === 'red') mgHorseTurn = 'black';
            else { mgHorseTurn = 'red'; mgHorseTurns--; }
            if (mgHorseTurns <= 0) { finishHorseMiniGame(); return; }
            selectedPiece = pieces.find(p => p.side === mgHorseTurn && !p.isGrass);
        }
        renderHorsePiecesClean(); updateHorseMiniGameHUD(); updateHorseFireBtn();
    } else { playWarnSound(); }
}

function updateHorseMiniGameLoop() {
    if (state !== 'MG_HORSE' || mgHorseMode !== 'SOLO') { stopHorseMiniGame(); return; }
    mgHorseTick++;
    if (mgHorseTick % 10 === 0) {
        mgHorseTimeLeft--; updateHorseMiniGameHUD();
        if (mgHorseTimeLeft <= 0) finishHorseMiniGame();
    }
}

function finishHorseMiniGame() {
    stopHorseMiniGame(); state = 'MG_HORSE_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    if (mgHorseMode === 'SOLO') {
        let rank = mgHorseScore.red >= 24 ? '千里奔襲・神速飛騎' : (mgHorseScore.red >= 15 ? '糧草豐足・精銳輕騎' : '馬不停蹄・運糧新兵');
        txt.innerHTML = `<h2 style="color:#f1c40f;">🐎 單人搶糧・試煉結算</h2><p style="color:#f0e6d2;line-height:1.9;">60 秒內共搶運 <b style="color:#2ecc71;font-size:1.3rem;">${mgHorseScore.red} 束</b> 軍糧！<br>獲得稱號：<b style="color:#48dbfb;">【${rank}】</b></p>`;
    } else {
        let res = mgHorseScore.red > mgHorseScore.black ? '🏆 紅方漢軍獲勝！' : (mgHorseScore.black > mgHorseScore.red ? '🏆 黑方楚軍獲勝！' : '🤝 勢均力敵・平手！');
        txt.innerHTML = `<h2 style="color:#f1c40f;">${res}</h2><p style="color:#f0e6d2;line-height:1.9;">🔴 紅方糧草：<b style="color:#ff4757;font-size:1.2rem;">${mgHorseScore.red} 束</b><br>🔵 黑方糧草：<b style="color:#48dbfb;font-size:1.2rem;">${mgHorseScore.black} 束</b></p>`;
    }
    txt.innerHTML += `<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;"><button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="startHorseMiniGame()">🔄 再玩一局</button><button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button></div>`;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}
