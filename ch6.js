let ch6Idx = 0;

function initChapterNav() {
    if (document.getElementById('chapter-nav')) return;
    const nav = document.createElement('div');
    nav.id = 'chapter-nav';
    const chapters = [
        { name: '1.帥士相', fn: startChapter1 },
        { name: '2.兵卒', fn: startChapter2 },
        { name: '3.戰車', fn: startChapter3 },
        { name: '4.投石炮', fn: startChapter4 },
        { name: '5.奇兵馬', fn: startChapter5 },
        { name: '6.終局22題', fn: startChapter6 },
        { name: '✨試煉廳', fn: showGrandFinale }
    ];
    chapters.forEach(c => {
        const b = document.createElement('button');
        b.className = 'nav-btn'; b.innerText = c.name;
        if (c.name === '✨試煉廳') { b.style.borderColor = '#f1c40f'; b.style.color = '#feca57'; }
        b.onclick = () => {
            if (typeof stopAllMiniGames === 'function') stopAllMiniGames();
            const ov = document.getElementById('blackout-overlay');
            if (ov) { ov.style.padding = '30px'; ov.style.justifyContent = 'center'; }
            toggleHintBtn(false);
            c.fn();
        };
        nav.appendChild(b);
    });
    const hdr = document.getElementById('header');
    hdr.insertBefore(nav, hdr.firstChild);
}
window.addEventListener('DOMContentLoaded', initChapterNav);

function toggleHintBtn(show) {
    let btn = document.getElementById('magic-hint-btn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'magic-hint-btn'; btn.innerText = '💡 一鍵提示';
        btn.style.cssText = 'margin-top:4px;padding:3px 12px;background:#f1c40f;color:#111;font-weight:bold;border:none;border-radius:4px;cursor:pointer;font-size:0.82rem;';
        btn.onclick = useCh6Hint;
        document.getElementById('header').appendChild(btn);
    }
    btn.style.display = show ? 'inline-block' : 'none';
}

function useCh6Hint() {
    if (state !== 'CH6_PLAY') return;
    const q = CH6_PUZZLES[ch6Idx];
    const mover = pieces.find(p => p.id.startsWith('p') && p.side === 'red');
    const target = pieces.find(p => p.side === 'black');
    if (mover) { selectedPiece = mover; renderPieces(); }
    if (target) {
        document.querySelectorAll('.piece.black').forEach(el => {
            el.style.boxShadow = '0 0 18px 6px #f1c40f';
        });
    }
    document.getElementById('dialogue-text').innerText = `💡【錦囊妙計】${q.hint}！（已為你選中對應將領，跟隨綠色落點即可！）`;
}

function playCh6ClashAnim(onFinish) {
    state = 'CH6_CLASH';
    document.getElementById('chapter-title').innerText = '第六關：垓下棋陣・兩軍列陣！';
    document.getElementById('quest-hint').innerText = '⚔️ 兩軍棋陣切磋中……';

    setTimeout(() => {
        pieces.forEach(p => {
            if (p.side === 'black' && p.type !== 'king' && p.type !== 'advisor') p.y += 2;
            if (p.side === 'red' && p.type !== 'king' && p.type !== 'advisor') p.y -= 2;
        });
        boardWrapper.classList.add('shake');
        setTimeout(() => boardWrapper.classList.remove('shake'), 400);
        renderPieces();
    }, 300);

    setTimeout(() => {
        pieces = pieces.filter(p => !['f8', 'f10', 'r8', 'r10', 'f4', 'r6'].includes(p.id));
        const r4 = pieces.find(p => p.id === 'r4');
        const f5 = pieces.find(p => p.id === 'f5');
        if (r4) { r4.x = 2; r4.y = 4; }
        if (f5) { f5.x = 6; f5.y = 5; }
        boardWrapper.classList.add('shake');
        setTimeout(() => boardWrapper.classList.remove('shake'), 400);
        renderPieces();
    }, 1150);

    setTimeout(() => {
        pieces = pieces.filter(p => !['f6', 'f7', 'r4', 'r5', 'f9', 'r9'].includes(p.id));
        boardWrapper.classList.add('shake');
        setTimeout(() => boardWrapper.classList.remove('shake'), 400);
        renderPieces();
    }, 2000);

    setTimeout(() => {
        if (onFinish) onFinish();
    }, 2800);
}

function startChapter6() {
    const pImg = document.getElementById('prologue-img');
    const tGrp = document.getElementById('title-group');
    if (pImg) pImg.style.display = 'none';
    if (tGrp) tGrp.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    ov.style.background = '#000';
    ov.style.padding = '30px';
    ov.style.justifyContent = 'center';
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('blackout-text').innerHTML = '第六關：垓下棋藝大決戰<br><span style="color:#f1c40f;">漢軍</span>與<span style="color:#a29bfe;">楚軍</span>全軍列陣對峙！';
    ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

    setTimeout(() => {
        state = 'CH6_TALK';
        selectedPiece = null;
        pieces = CH6_FACEOFF_PCS.map(item => ({
            id: item.id, type: item.tp, side: item.sd,
            avatar: item.av, char: item.ch, name: item.nm, x: item.x, y: item.y
        }));
        renderPieces();
        document.getElementById('chapter-title').innerText = '第六關：垓下對峙・兩軍叫陣';
        document.getElementById('quest-hint').innerText = '點擊下方對話框推進兩軍對話...';
        ov.style.opacity = '0';

        setTimeout(() => {
            ov.style.display = 'none';
            playDialogue(CH6_STORY.intro, () => {
                playCh6ClashAnim(() => {
                    playDialogue(CH6_STORY.afterClash, () => {
                        ch6Idx = 0;
                        state = 'CH6_PLAY';
                        toggleHintBtn(true);
                        loadCh6Puzzle(0);
                    });
                });
            });
        }, 1000);
    }, 1800);
}
function loadCh6Puzzle(idx) {
    const q = CH6_PUZZLES[idx];
    pieces = q.pcs.map(item => ({
        id: item.id, type: item.tp, side: item.sd,
        avatar: item.av, char: item.ch, name: item.nm, x: item.x, y: item.y
    }));
    selectedPiece = pieces.find(p => p.side === 'red');
    renderPieces();
    document.getElementById('chapter-title').innerText = `終局之戰（${idx + 1}/${CH6_PUZZLES.length}）${q.title}`;
    document.getElementById('quest-hint').innerText = `任務：${q.hint}`;
}

function handleCh6Move(x, y) {
    const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
    selectedPiece.x = x; selectedPiece.y = y;

    if (enemy) {
        pieces = pieces.filter(p => p.id !== enemy.id);
        renderPieces();

        const remainingEnemies = pieces.filter(p => p.side === 'black');
        if (remainingEnemies.length > 0) {
            document.getElementById('dialogue-text').innerText = '🔥【漂亮！】已擊破第一處目標，繼續借力攻打下一個目標！';
            return;
        }

        selectedPiece = null; renderPieces();
        ch6Idx++;
        if (ch6Idx < CH6_PUZZLES.length) {
            setTimeout(() => loadCh6Puzzle(ch6Idx), 380);
        } else {
            state = 'DONE';
            toggleHintBtn(false);
            document.getElementById('chapter-title').innerText = '🏆 終局通關：小小兵仙';
            document.getElementById('quest-hint').innerText = `全數 ${CH6_PUZZLES.length} 題終局考驗完成！`;
            playDialogue(CH6_STORY.complete, showGrandFinale);
        }
    } else {
        renderPieces();
        const target = pieces.find(p => p.side === 'black');
        if (target && canCh6Move(selectedPiece, target.x, target.y)) {
            document.getElementById('dialogue-text').innerText = '🔥【捉！】已成功鎖定目標，再走一步將它拿下！';
        }
    }
}

function showGrandFinale() {
    if (typeof stopAllMiniGames === 'function') stopAllMiniGames();
    const pImg = document.getElementById('prologue-img');
    const tGrp = document.getElementById('title-group');
    if (pImg) pImg.style.display = 'none';
    if (tGrp) tGrp.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    const txt = document.getElementById('blackout-text');
    const btn = document.getElementById('start-btn');

    ov.style.padding = '0 20px 18px 20px';
    ov.style.justifyContent = 'flex-start';
    txt.style.fontSize = '0.92rem';
    txt.style.lineHeight = '1.6';
    txt.style.width = '100%';

    txt.innerHTML = `
        <img id="ending-img" src="ending.png" alt="兵仙伸手相邀" style="width: calc(100% + 40px); margin: 0 -20px 10px -20px; height: 40vh; max-height: 310px; object-fit: cover; object-position: center 45%; -webkit-mask-image: linear-gradient(to bottom, #000 80%, transparent 100%); mask-image: linear-gradient(to bottom, #000 80%, transparent 100%); pointer-events: none;">

        <div style="position: relative; z-index: 2;">
            <span style="color:#f1c40f; font-size:1.05rem; font-weight:bold;">韓信（兵仙）：</span><br>
            <span style="color:#fff8eb;">
                「有緣人！我一身本領已傳授給你啦！<br>
                快帶著這份智慧回到圖書館，成為新一代的『小小兵仙』吧！」
            </span>
            <div style="color:#7bed9f; font-size:0.84rem; margin-top:6px;">
                📖 藍光一閃，你回到了溫暖的圖書館，桌上的《楚漢棋談》正閃閃發光……
            </div>

            <div id="easter-egg-panel" style="background:rgba(241,196,15,0.12); border:1px solid #f1c40f; border-radius:8px; padding:8px 10px; margin-top:10px;">
                <div style="color:#feca57; font-weight:bold; font-size:0.88rem; margin-bottom:6px;">✨ 已解鎖彩蛋：《兵仙試煉》五大迷你挑戰</div>
                <div style="display:flex; gap:5px; justify-content:center; flex-wrap:wrap;">
                    <button class="nav-btn" style="border-color:#f1c40f; color:#fff;" onclick="openMiniGamePreview('帥')">👑 帥</button>
                    <button class="nav-btn" style="border-color:#f1c40f; color:#fff;" onclick="openMiniGamePreview('車')">🛞 車</button>
                    <button class="nav-btn" style="border-color:#f1c40f; color:#fff;" onclick="openMiniGamePreview('馬')">🐎 馬</button>
                    <button class="nav-btn" style="border-color:#f1c40f; color:#fff;" onclick="openMiniGamePreview('炮')">💣 炮</button>
                    <button class="nav-btn" style="border-color:#f1c40f; color:#fff;" onclick="openMiniGamePreview('兵')">🔥 兵</button>
                </div>
                <div id="minigame-msg" style="color:#ffeaa7; font-size:0.78rem; margin-top:5px; min-height:16px;">點擊上方任一兵種，隨時進入試煉玩一局！</div>
            </div>
        </div>
    `;

    btn.style.display = 'inline-block';
    btn.style.marginTop = '10px';
    btn.style.padding = '8px 26px';
    btn.innerText = '再玩一次（回到圖書館）';
    btn.onclick = () => location.reload();

    ov.style.display = 'flex';
    setTimeout(() => { ov.style.opacity = '1'; }, 100);
}

function openMiniGamePreview(pieceType) {
    if (pieceType === '帥' && typeof startKingMiniGame === 'function') { startKingMiniGame(); return; }
    if (pieceType === '車' && typeof startRookMiniGame === 'function') { startRookMiniGame(); return; }
    if (pieceType === '馬' && typeof startHorseMiniGame === 'function') { startHorseMiniGame(); return; }
    if (pieceType === '炮' && typeof startCannonMiniGame === 'function') { startCannonMiniGame(); return; }
    if (pieceType === '兵' && typeof startPawnMiniGame === 'function') { startPawnMiniGame(); return; }
}
