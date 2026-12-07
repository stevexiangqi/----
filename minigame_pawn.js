let mgPawnTimer = null, mgPawnTick = 0, mgPawnTimeLeft = 60;
let mgPawnPower = 20, mgPawnStage = 1, mgPawnKills = 0, mgPawnDrumLeft = 2;

const PAWN_RANKS = new Array(
    '列卒', '伍長（管5人）', '什長（管10人）', '屯長（管50人）', '百將（管100人）',
    '軍候（管數百人）', '司馬（管千人）', '校尉（八校尉）', '都尉',
    '裨將軍', '偏將軍', '伏波將軍（雜號）', '左將軍', '驃騎將軍', '👑 大將軍（封狼居胥）'
);

function getPawnRankName() {
    return PAWN_RANKS.at(Math.min(mgPawnStage - 1, PAWN_RANKS.length - 1));
}

function startPawnMiniGame() {
    stopPawnMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);

    state = 'MG_PAWN';
    mgPawnTick = 0; mgPawnTimeLeft = 60;
    mgPawnPower = 20; mgPawnStage = 1; mgPawnKills = 0; mgPawnDrumLeft = 2;

    boardWrapper.style.opacity = '1';
    drawBoard();
    initCells();
    createPawnDrumBtn();
    setupPawnStage(1);

    document.getElementById('chapter-title').innerText = '🔥 兵之試煉：小兵封侯（60秒）';
    document.getElementById('speaker-name').innerText = '韓信（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「支援【鍵盤 ↑←→ / WAD】！斬殺楚將不會吸收其戰力；若陷入苦戰或走到底線戰力不足，可擂響【🥁 十面埋伏戰歌】強行 +100 戰力！」';
    document.getElementById('next-indicator').innerText = '● 每局自帶 2 次戰歌鼓舞（+100戰力）';

    mgPawnTimer = setInterval(updatePawnMiniGameLoop, 100);
}

function stopPawnMiniGame() {
    if (mgPawnTimer) { clearInterval(mgPawnTimer); mgPawnTimer = null; }
    const dBtn = document.getElementById('mg-drum-btn');
    if (dBtn) dBtn.remove();
    document.querySelectorAll('.mg-fx, .arrow-warn').forEach(el => el.remove());
}

function createPawnDrumBtn() {
    let btn = document.getElementById('mg-drum-btn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'mg-drum-btn';
        btn.style.cssText = 'margin-top:4px;padding:3px 12px;background:#b8292f;color:#f1c40f;font-weight:bold;border:1px solid #f1c40f;border-radius:4px;cursor:pointer;font-size:0.82rem;';
        btn.onclick = usePawnBattleDrum;
        document.getElementById('header').appendChild(btn);
    }
    updatePawnDrumBtnText();
}

function updatePawnDrumBtnText() {
    const btn = document.getElementById('mg-drum-btn');
    if (!btn) return;
    btn.innerText = mgPawnDrumLeft > 0 ? `🥁 十面埋伏戰歌：+100戰力（剩 ${mgPawnDrumLeft} 次）` : '🥁 戰歌鼓舞已用盡';
    btn.style.opacity = mgPawnDrumLeft > 0 ? '1' : '0.5';
}

function usePawnBattleDrum() {
    if (state !== 'MG_PAWN' || mgPawnDrumLeft <= 0) return;
    mgPawnDrumLeft--;
    mgPawnPower += 100;
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (hero) {
        hero.power = mgPawnPower;
        hero.char = `${mgPawnPower}`;
        hero.name = `戰力${mgPawnPower}`;
        if (typeof showMgFloatingText === 'function') showMgFloatingText(hero.x, hero.y, '🥁 十面埋伏！戰力+100', '#f1c40f');
    }
    if (typeof playCaptureSound === 'function') playCaptureSound();
    boardWrapper.classList.add('shake'); setTimeout(() => boardWrapper.classList.remove('shake'), 350);
    document.getElementById('dialogue-text').innerText = '🥁【四面楚歌，戰鼓雷動！】漢軍士氣大振，你的戰力暴增 +100！';
    updatePawnDrumBtnText();
    updatePawnMiniGameHUD();
    renderPieces();
}

function setupPawnStage(stage) {
    mgPawnStage = stage;
    const bossPower = stage * 50;
    pieces = new Array(
        { id: 'pawn_hero', type: 'pawn', side: 'red', avatar: '🔥', char: `${mgPawnPower}`, name: `戰力${mgPawnPower}`, x: 4, y: 4, power: mgPawnPower },
        { id: 'boss_gen', type: 'king', side: 'black', avatar: '👹', char: `${bossPower}`, name: `楚將(${bossPower})`, x: 4, y: 0, power: bossPower }
    );

    // 固定生成 4 名 +5 戰力小兵與 2 名 +10 戰力精銳兵
    const normalGain = 5;
    const eliteGain = 10;
    for (let i = 0; i < 6; i++) {
        let rx, ry, tries = 0;
        do {
            rx = Math.floor(Math.random() * 9);
            ry = 1 + Math.floor(Math.random() * 4);
            tries++;
        } while (pieces.some(p => p.x === rx && p.y === ry) && tries < 30);

        if (tries < 30) {
            const pwr = (i < 4) ? normalGain : eliteGain;
            pieces.push({
                id: 'csoldier_' + i + '_' + Math.random(), type: 'pawn', side: 'black',
                avatar: '⚔️', char: `+${pwr}`, name: `戰力${pwr}`, x: rx, y: ry, power: pwr
            });
        }
    }
    selectedPiece = pieces.at(0);
    updatePawnMiniGameHUD();
    renderPieces();
}

function showPawnMiniGameHints() {
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move', 'danger-zone'));
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;
    document.querySelectorAll('.cell').forEach(cell => {
        const cx = +cell.dataset.x, cy = +cell.dataset.y;
        const dx = cx - hero.x, dy = cy - hero.y;
        if ((dx === 0 && dy === -1) || (Math.abs(dx) === 1 && dy === 0)) {
            cell.classList.add('valid-move');
        }
    });
}
function updatePawnMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        hint.innerHTML = `⏳ <b style="color:#f1c40f;">${mgPawnTimeLeft}秒</b> ｜ 🎖️ <b style="color:#48dbfb;">${getPawnRankName()}</b> ｜ ⚔️ 戰力：<b style="color:#2ecc71;">${mgPawnPower}</b>`;
    }
}

function movePawnInMiniGame(tx, ty) {
    if (state !== 'MG_PAWN') return;
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;
    if (tx < 0 || tx >= 9 || ty < 0 || ty >= 10) return;

    const dx = tx - hero.x, dy = ty - hero.y;
    if (!((dx === 0 && dy === -1) || (Math.abs(dx) === 1 && dy === 0))) return;

    const enemy = pieces.find(p => p.x === tx && p.y === ty && p.side === 'black');
    if (enemy) {
        if (mgPawnPower >= enemy.power) {
            mgPawnKills++;
            pieces = pieces.filter(p => p.id !== enemy.id);

            if (enemy.id === 'boss_gen') {
                if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, '🎖️ 斬將晉升！', '#f1c40f');
                setupPawnStage(mgPawnStage + 1);
                document.getElementById('dialogue-text').innerText = `🔥 斬殺守將！軍功晉升為【${getPawnRankName()}】！下一關敵將戰力 ${mgPawnStage * 50}（注意：斬將不吸戰力）！`;
                return;
            } else {
                mgPawnPower += enemy.power;
                hero.power = mgPawnPower;
                hero.char = `${mgPawnPower}`;
                hero.name = `戰力${mgPawnPower}`;
                if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, `⚔️ 戰力+${enemy.power}`, '#2ecc71');
            }
        } else {
            if (typeof playWarnSound === 'function') playWarnSound();
            if (typeof showMgFloatingText === 'function') showMgFloatingText(tx, ty, `⚠️ 戰力不足(${enemy.power})！`, '#ff4757');
            return;
        }
    }

    hero.x = tx;
    hero.y = ty;
    updatePawnMiniGameHUD();
    renderPieces();
}

function triggerRandomBattleArrow() {
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;
    const ax = Math.random() < 0.5 ? hero.x : Math.floor(Math.random() * 9);
    const ay = Math.random() < 0.5 ? hero.y : Math.floor(Math.random() * 5);

    const warn = document.createElement('div');
    warn.className = 'arrow-warn';
    warn.innerText = '🎯';
    warn.style.cssText = `position:absolute; left:${OFF + ax * CELL}px; top:${OFF + ay * CELL}px; transform:translate(-50%,-50%); font-size:24px; z-index:35; pointer-events:none; animation:pulse 0.4s infinite;`;
    gridLayer.appendChild(warn);

    setTimeout(() => {
        warn.remove();
        if (state !== 'MG_PAWN') return;
        const curHero = pieces.find(p => p.id === 'pawn_hero');
        if (curHero && curHero.x === ax && curHero.y === ay) {
            mgPawnPower = Math.max(10, mgPawnPower - 15);
            curHero.power = mgPawnPower;
            curHero.char = `${mgPawnPower}`;
            curHero.name = `戰力${mgPawnPower}`;
            if (typeof playWarnSound === 'function') playWarnSound();
            boardWrapper.classList.add('shake'); setTimeout(() => boardWrapper.classList.remove('shake'), 300);
            if (typeof showMgFloatingText === 'function') showMgFloatingText(ax, ay, '🏹 中箭！戰力-15', '#ff4757');
            updatePawnMiniGameHUD();
            renderPieces();
        }
    }, 1200);
}

function updatePawnMiniGameLoop() {
    if (state !== 'MG_PAWN') { stopPawnMiniGame(); return; }
    mgPawnTick++;

    if (mgPawnTick % 10 === 0) {
        mgPawnTimeLeft--;
        updatePawnMiniGameHUD();
        if (mgPawnTimeLeft <= 0) { finishPawnMiniGame(); return; }
    }

    if (mgPawnTick % 35 === 15) {
        triggerRandomBattleArrow();
    }
}

function finishPawnMiniGame() {
    stopPawnMiniGame(); state = 'MG_PAWN_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:8px;">🔥 兵之試煉・論功行賞！</h2>
        <p style="color:#f0e6d2; line-height:1.85;">
            你從一介過河小卒浴血奮戰，斬敵 <b style="color:#2ecc71;">${mgPawnKills} 名</b>、最終戰力 <b style="color:#48dbfb;">${mgPawnPower}</b>！<br>
            獲封最高官職：<br>
            <span style="color:#feca57; font-size:1.25rem; font-weight:bold;">🎖️ ${getPawnRankName()}</span>
        </p>
        <div style="margin-top:16px; display:flex; gap:10px; justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px; border-color:#f1c40f; color:#f1c40f;" onclick="startPawnMiniGame()">🔄 再衝一次軍階</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>
    `;
    document.getElementById('start-btn').style.display = 'none';
    ov.style.display = 'flex'; setTimeout(() => { ov.style.opacity = '1'; }, 50);
}

window.addEventListener('keydown', (e) => {
    if (state !== 'MG_PAWN') return;
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;

    let nx = hero.x, ny = hero.y;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') ny--;
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') nx--;
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') nx++;
    else return;

    e.preventDefault();
    movePawnInMiniGame(nx, ny);
});