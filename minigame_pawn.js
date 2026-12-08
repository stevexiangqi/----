let mgPawnTimer = null, mgPawnTick = 0, mgPawnTimeLeft = 60;
let mgPawnPower = 20, mgPawnStage = 1, mgPawnKills = 0, mgPawnDrumLeft = 2;
const PAWN_RANKS = ['過河小卒', '伍長', '什長', '百夫長', '千夫長', '裨將軍', '偏將軍', '鎮國大將軍', '封侯拜相'];

function startPawnMiniGame() {
    stopPawnMiniGame();
    if (typeof toggleHintBtn === 'function') toggleHintBtn(false);
    state = 'MG_PAWN_INTRO';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text'), sb = document.getElementById('start-btn');
    if (sb) sb.style.display = 'none';
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `
        <h2 style="color:#f1c40f; margin-bottom:12px;">🔥 兵之試煉：小兵封侯</h2>
        <div style="text-align:left; display:inline-block; color:#f0e6d2; line-height:1.8; font-size:0.95rem; background:rgba(0,0,0,0.4); padding:14px 18px; border-radius:8px; border:1px solid #8c6239;">
            <p style="margin:4px 0;">♟️ <b>過河小卒：</b>只能<b>向前、向左、向右</b>移動一格（支援點擊或鍵盤 <b>↑←→ / WAD</b>）。</p>
            <p style="margin:4px 0;">⚔️ <b>吞併壯大：</b>撞上戰力<b>小於或等於</b>自己的敵兵即可吸收戰力；斬殺底線<b>楚將(👹)</b>可晉升官職。</p>
            <p style="margin:4px 0;">🏹 <b>閃避冷箭：</b>戰場會隨機出現 <b>🎯 瞄準記號</b>，1.2 秒後未離開將損失 15 戰力。</p>
            <p style="margin:4px 0;">🥁 <b>戰歌鼓舞：</b>每局有 <b>2 次</b>機會點擊上方戰歌按鈕，立刻 <b>+100 戰力</b>（限時 60 秒）。</p>
        </div>
        <div style="margin-top:18px; display:flex; gap:12px; justify-content:center;">
            <button class="nav-btn" style="padding:10px 24px; border-color:#f1c40f; color:#f1c40f; font-weight:bold;" onclick="beginPawnMiniGameLoop()">⚔️ 開始挑戰</button>
            <button class="nav-btn" style="padding:10px 18px;" onclick="showGrandFinale()">🔙 返回大廳</button>
        </div>`;
    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 30);
}

function beginPawnMiniGameLoop() {
    stopPawnMiniGame();
    const ov = document.getElementById('blackout-overlay');
    if (ov) { ov.style.opacity = '0'; ov.style.display = 'none'; }
    state = 'MG_PAWN';
    mgPawnTick = 0; mgPawnTimeLeft = 60; mgPawnPower = 20; mgPawnStage = 1; mgPawnKills = 0; mgPawnDrumLeft = 2;
    boardWrapper.style.opacity = '1'; drawBoard(); initCells(); createPawnDrumBtn(); setupPawnStage(1);
    document.getElementById('chapter-title').innerText = '🔥 兵之試煉：小兵封侯（60秒）';
    document.getElementById('speaker-name').innerText = '韓信（帥）';
    document.getElementById('speaker-name').style.color = '#f1c40f';
    document.getElementById('dialogue-text').innerText = '「支援【鍵盤 ↑←→ / WAD】！沿路吞併綠色弱敵壯大戰力，斬殺底線楚將即可晉升官職！」';
    document.getElementById('next-indicator').innerText = '● 每局自帶 2 次戰歌鼓舞（+100戰力）';
    mgPawnTimer = setInterval(updatePawnMiniGameLoop, 100);
}

function stopPawnMiniGame() {
    if (mgPawnTimer) { clearInterval(mgPawnTimer); mgPawnTimer = null; }
    document.querySelectorAll('.mg-fx, .mg-arrow-warn, #pawn-drum-btn').forEach(el => el.remove());
}

function createPawnDrumBtn() {
    const old = document.getElementById('pawn-drum-btn');
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.id = 'pawn-drum-btn'; btn.className = 'nav-btn';
    btn.style.cssText = 'position:absolute; top:8px; left:50%; transform:translateX(-50%); z-index:45; background:rgba(192,57,43,0.92); border-color:#f1c40f; color:#fff; padding:5px 14px; font-size:0.82rem; box-shadow:0 2px 10px rgba(0,0,0,0.65); font-weight:bold;';
    btn.onclick = triggerPawnDrum;
    boardWrapper.appendChild(btn);
    updatePawnDrumBtn();
}

function updatePawnDrumBtn() {
    const btn = document.getElementById('pawn-drum-btn');
    if (!btn) return;
    btn.innerText = mgPawnDrumLeft > 0 ? `🥁 擂響戰歌 +100戰力 (${mgPawnDrumLeft}次)` : '🥁 戰歌次數已用盡 (0次)';
    btn.style.background = mgPawnDrumLeft > 0 ? 'rgba(192,57,43,0.92)' : 'rgba(80,80,80,0.8)';
}

function triggerPawnDrum() {
    if (state !== 'MG_PAWN') return;
    if (mgPawnDrumLeft <= 0) { playWarnSound(); return; }
    mgPawnDrumLeft--; mgPawnPower += 100;
    playCaptureSound();
    boardWrapper.classList.add('shake');
    setTimeout(() => boardWrapper.classList.remove('shake'), 250);
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (hero) {
        hero.name = `漢軍${getPawnRankName()} (戰力:${mgPawnPower})`;
        showMgFloatingText(hero.x, hero.y, '🥁 十面埋伏戰歌！戰力 +100', '#f1c40f');
    }
    updatePawnDrumBtn(); renderPawnPowerBadges(); updatePawnMiniGameHUD();
}

function getPawnRankName() {
    return PAWN_RANKS[Math.min(PAWN_RANKS.length - 1, mgPawnStage - 1)];
}

function setupPawnStage(stage) {
    document.querySelectorAll('.mg-arrow-warn').forEach(el => el.remove());
    const bossPower = Math.floor(mgPawnPower * (1.15 + stage * 0.05)) + 10;
    const bossX = 2 + Math.floor(Math.random() * 5);

    pieces = [
        { id: 'pawn_hero', type: 'pawn', side: 'red', avatar: '🔥', char: '兵', name: `漢軍${getPawnRankName()} (戰力:${mgPawnPower})`, x: 4, y: 9 },
        { id: 'pawn_boss', type: 'king', side: 'black', avatar: '👹', char: '將', name: `楚將 (戰力:${bossPower})`, power: bossPower, isBoss: true, x: bossX, y: 0 }
    ];
    selectedPiece = pieces[0];
    const used = new Set(['4,9', `${bossX},0`]);

    let curSimPower = mgPawnPower;
    for (let row = 8; row >= 1; row--) {
        const stepGain = Math.max(6, Math.ceil((bossPower - curSimPower + 15) / row));
        const gx = Math.floor(Math.random() * 9);
        if (!used.has(`${gx},${row}`)) {
            used.add(`${gx},${row}`);
            pieces.push({ id: `food_${stage}_${row}`, type: 'pawn', side: 'black', avatar: '⚔️', char: '卒', name: `楚卒 (戰力:${stepGain})`, power: stepGain, x: gx, y: row });
            curSimPower += stepGain;
        }
    }

    let extra = 0;
    while (extra < 18) {
        const ex = Math.floor(Math.random() * 9), ey = 1 + Math.floor(Math.random() * 8);
        if (!used.has(`${ex},${ey}`)) {
            used.add(`${ex},${ey}`);
            const isWeak = Math.random() < 0.75;
            const pwr = isWeak
                ? Math.max(5, Math.floor(mgPawnPower * (0.25 + Math.random() * 0.45)))
                : Math.floor(mgPawnPower * (1.2 + Math.random() * 0.6)) + 10;
            pieces.push({
                id: `mob_${stage}_${extra}`, type: isWeak ? 'pawn' : 'rook', side: 'black',
                avatar: isWeak ? '🛡️' : '💀', char: isWeak ? '兵' : '尉',
                name: isWeak ? `楚兵 (戰力:${pwr})` : `精銳楚尉 (戰力:${pwr})`, power: pwr, x: ex, y: ey
            });
            extra++;
        }
    }
    renderPieces(); renderPawnPowerBadges(); updatePawnMiniGameHUD();
}
function renderPawnPowerBadges() {
    document.querySelectorAll('.pawn-pwr-tag').forEach(el => el.remove());
    pieces.forEach(p => {
        const dom = document.getElementById('piece-' + p.id);
        if (!dom) return;
        const tag = document.createElement('div');
        tag.className = 'pawn-pwr-tag';
        const val = p.id === 'pawn_hero' ? mgPawnPower : p.power;
        const canEat = p.id === 'pawn_hero' || mgPawnPower >= p.power;
        tag.innerText = val;
        tag.style.cssText = `position:absolute; bottom:-6px; left:50%; transform:translateX(-50%); background:${p.id === 'pawn_hero' ? '#d35400' : (canEat ? '#27ae60' : '#c0392b')}; color:#fff; font-size:0.65rem; font-weight:bold; padding:0 4px; border-radius:4px; line-height:1.2; border:1px solid #fff; pointer-events:none;`;
        dom.appendChild(tag);
    });
}

function updatePawnMiniGameHUD() {
    const hint = document.getElementById('quest-hint');
    if (hint) {
        hint.innerHTML = `⏳ <b style="color:#f1c40f;">${mgPawnTimeLeft}秒</b> ｜ 🎖️ <b style="color:#48dbfb;">${getPawnRankName()}</b> ｜ 🔥 戰力：<b style="color:#2ecc71;">${mgPawnPower}</b>`;
    }
}

function movePawnInMiniGame(tx, ty) {
    if (state !== 'MG_PAWN') return;
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;

    const dx = tx - hero.x, dy = ty - hero.y;
    const isValidStep = (dy === -1 && dx === 0) || (dy === 0 && Math.abs(dx) === 1);
    if (!isValidStep) {
        playWarnSound();
        if (dy > 0) showMgFloatingText(hero.x, hero.y, '❌ 過河卒子不後退！', '#ff4757');
        return;
    }

    const target = getPieceAt(tx, ty);
    if (target && target.side === 'black') {
        if (mgPawnPower >= target.power) {
            playCaptureSound();
            if (target.isBoss) {
                mgPawnKills++; mgPawnStage++;
                showMgFloatingText(tx, ty, `👑 斬將封賞！晉升【${getPawnRankName()}】`, '#f1c40f');
                setupPawnStage(mgPawnStage);
                return;
            } else {
                mgPawnPower += target.power; mgPawnKills++;
                hero.x = tx; hero.y = ty;
                hero.name = `漢軍${getPawnRankName()} (戰力:${mgPawnPower})`;
                pieces = pieces.filter(p => p.id !== target.id);
                showMgFloatingText(tx, ty, `⚔️ 吞併！戰力 +${target.power}`, '#2ecc71');
            }
        } else {
            playWarnSound();
            const loss = Math.max(5, Math.floor(mgPawnPower * 0.2));
            mgPawnPower = Math.max(5, mgPawnPower - loss);
            hero.name = `漢軍${getPawnRankName()} (戰力:${mgPawnPower})`;
            boardWrapper.classList.add('shake');
            setTimeout(() => boardWrapper.classList.remove('shake'), 250);
            showMgFloatingText(tx, ty, `💥 不敵強敵！戰力 -${loss}`, '#ff4757');
        }
    } else {
        hero.x = tx; hero.y = ty; playMoveSound();
    }

    if (hero.y === 0) {
        showMgFloatingText(hero.x, 0, '🔄 抵達底線！重整戰陣再戰！', '#48dbfb');
        setupPawnStage(mgPawnStage);
        return;
    }

    renderPieces(); renderPawnPowerBadges(); updatePawnMiniGameHUD();
}

function spawnPawnArrowWarning() {
    const hero = pieces.find(p => p.id === 'pawn_hero');
    if (!hero) return;
    const ax = Math.max(0, Math.min(8, hero.x + Math.floor(Math.random() * 3) - 1));
    const ay = Math.max(1, Math.min(9, hero.y + Math.floor(Math.random() * 3) - 1));

    const warn = document.createElement('div');
    warn.className = 'mg-arrow-warn';
    warn.innerText = '🎯';
    warn.style.cssText = `position:absolute; left:${OFF + ax * CELL}px; top:${OFF + ay * CELL}px; transform:translate(-50%,-50%); font-size:1.5rem; z-index:35; pointer-events:none; animation:pulse 0.4s infinite;`;
    gridLayer.appendChild(warn);

    setTimeout(() => {
        warn.remove();
        if (state !== 'MG_PAWN') return;
        const curHero = pieces.find(p => p.id === 'pawn_hero');
        if (curHero && curHero.x === ax && curHero.y === ay) {
            playWarnSound();
            mgPawnPower = Math.max(5, mgPawnPower - 15);
            curHero.name = `漢軍${getPawnRankName()} (戰力:${mgPawnPower})`;
            boardWrapper.classList.add('shake');
            setTimeout(() => boardWrapper.classList.remove('shake'), 250);
            showMgFloatingText(ax, ay, '🏹 中箭負傷！戰力 -15', '#ff4757');
            renderPawnPowerBadges(); updatePawnMiniGameHUD();
        }
    }, 1200);
}

function updatePawnMiniGameLoop() {
    if (state !== 'MG_PAWN') { stopPawnMiniGame(); return; }
    mgPawnTick++;
    if (mgPawnTick % 10 === 0) {
        mgPawnTimeLeft--; updatePawnMiniGameHUD();
        if (mgPawnTimeLeft <= 0) { finishPawnMiniGame(); return; }
    }
    if (mgPawnTick % 25 === 0) spawnPawnArrowWarning();
}

function finishPawnMiniGame() {
    stopPawnMiniGame(); state = 'MG_PAWN_END';
    const ov = document.getElementById('blackout-overlay'), txt = document.getElementById('blackout-text');
    ov.style.padding = '25px'; ov.style.justifyContent = 'center';
    txt.innerHTML = `<h2 style="color:#f1c40f;">🔥 小兵封侯・試煉結算</h2>
        <p style="color:#f0e6d2;line-height:1.9;">最終官職：<b style="color:#48dbfb;font-size:1.25rem;">【${getPawnRankName()}】</b><br>最終戰力：<b style="color:#2ecc71;font-size:1.2rem;">${mgPawnPower}</b>（共斬敵 ${mgPawnKills} 名）</p>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;">
            <button class="nav-btn" style="padding:8px 18px;border-color:#f1c40f;color:#f1c40f;" onclick="beginPawnMiniGameLoop()">🔄 再闖一次</button>
            <button class="nav-btn" style="padding:8px 18px;" onclick="showGrandFinale()">🔙 返回彩蛋大廳</button>
        </div>`;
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
