const CH4_STORY = {
    intro: [
        { speaker: '韓信（帥）', text: '「張司徒你看，戰車在平地跑很快，但只要前面有一顆大石頭擋住，就過不去了！」' },
        { speaker: '張良（仕）', text: '「哈哈，主公、韓元帥不必操心！我有好點子！我們在戰車上裝一個大投石器，把大石頭當作『跳板』，就能飛過去打擊遠方的目標！」' },
        { speaker: '主角', text: '「把障礙物當跳板？聽起來好像超級厲害的投石車（炮）！」' },
        { speaker: '系統教學', text: '【車與炮大比拚】看棋盤上：上面「戰車」被巨石擋住要繞 3 步；下面「投石車(炮)」可以【借巨石當跳板】，1 步就飛過去轟炸楚營！' },
        { speaker: '系統教學', text: '【練習 1／4】你可以先點上面「戰車」看看它被石頭卡住，再點下面「投石車(炮)」一發轟炸楚營！' }
    ],
    q1Done: [
        { speaker: '劉邦（帥）', text: '「太神奇了！戰車要繞三步的路，投石車一發就命中了！」' },
        { speaker: '張良（仕）', text: '「而且不管是自己人還是敵人，只要中間『剛好隔一顆棋子』，都可以當作炮台跳板喔！」' },
        { speaker: '系統教學', text: '【練習 2／4：炮台不分敵我】前面有兩座楚營！先借「漢軍(自己人)」當跳板轟掉【楚營 1】，再借「楚軍(敵人)」當跳板連環轟掉【楚營 2】吧！' }
    ],
    q2Done: [
        { speaker: '韓信（帥）', text: '「連環兩發都命中！那如果前面同時堆了兩顆大石頭呢？」' },
        { speaker: '張良（仕）', text: '「兩顆石頭太擠啦，會擋住視線！必須『剛好只隔一顆』才能發射喔！」' },
        { speaker: '系統教學', text: '【練習 3／4：只能隔一顆】楚營左邊只有 1 個炮台，下邊卻有 2 個阻礙！請從左下角移動投石車，找到只有 1 個跳板的路線開炮吧！' }
    ],
    q3Done: [
        { speaker: '張良（仕）', text: '「還有一點要記住：如果前面空蕩蕩、一顆跳板都沒有，投石車也是打不到敵人的喔！」' },
        { speaker: '系統教學', text: '【練習 4／4：沒有跳板不能打】左邊敵兵面前空空的，直接瞄準也打不到！請橫移投石車，借用中間的巨石當跳板再轟炸吧！' }
    ],
    complete: [
        { speaker: '主角', text: '「原來『炮』走路跟『車』一樣走直橫線，但吃敵人的時候，中間一定要剛好隔一顆棋子當跳板，我又學懂一招了！」' },
        { speaker: '韓信（帥）', text: '「有了戰車跟投石車，接下來再請主公去看看最後一支秘密部隊吧！」' },
        { speaker: '系統提示', text: '🎉 恭喜完成【第四關：霹靂投石車】！你已經完全學會「炮」的走法囉！' }
    ]
};

let ch4Step = 0;

function startChapter4() {
    const pImg = document.getElementById('prologue-img');
    const mTitle = document.getElementById('main-game-title');
    if (pImg) pImg.style.display = 'none';
    if (mTitle) mTitle.style.display = 'none';

    const ov = document.getElementById('blackout-overlay');
    ov.style.background = '#000';
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('blackout-text').innerHTML = '第四關：霹靂神機・投石車<br><span style="color:#48dbfb;">張良</span>獻計改良戰車，隔山打牛！';
    ov.style.display = 'flex'; setTimeout(() => ov.style.opacity = '1', 50);

    setTimeout(() => {
        ch4Step = 1;
        pieces = [
            // 上方橫線對照組：可點擊的「戰車」，被巨石擋住（繞路要走 3 步）
            { id: 'demo_rook', type: 'rook', side: 'red', avatar: '🛞', char: '車', name: '戰車(3步)', x: 1, y: 2 },
            { id: 'demo_stone', type: 'obstacle', side: 'obstacle', avatar: '🪨', char: '石', name: '巨石', x: 4, y: 2 },
            { id: 'demo_camp', type: 'obstacle', side: 'obstacle', avatar: '⛺', char: '卒', name: '楚營', x: 7, y: 2 },

            // 下方橫線實戰組：「炮」借巨石當炮台（只需 1 步隔山打牛）
            { id: 'cannon', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '投石車(1步)', x: 1, y: 7 },
            { id: 'shield', type: 'obstacle', side: 'obstacle', avatar: '🪨', char: '石', name: '巨石', x: 4, y: 7 },
            { id: 't1', type: 'pawn', side: 'black', avatar: '⛺', char: '卒', name: '楚營', x: 7, y: 7 }
        ];
        renderPieces(); ov.style.opacity = '0';
        setTimeout(() => {
            ov.style.display = 'none';
            document.getElementById('chapter-title').innerText = '第四關（練習 1/4）：戰車(3步) vs 投石車(1步)';
            document.getElementById('quest-hint').innerText = '練習 1：先點上方「戰車」看它被巨石卡住，再點下方「投石車(炮)」一擊轟炸楚營！';
            playDialogue(CH4_STORY.intro, () => {
                state = 'MOVE_CANNON';
                selectedPiece = pieces.find(p => p.id === 'demo_rook');
                renderPieces();
            });
        }, 1000);
    }, 1800);
}

function handleCannonMove(x, y) {
    const enemy = pieces.find(p => p.x === x && p.y === y && p.side === 'black');
    selectedPiece.x = x; selectedPiece.y = y;
    if (enemy) pieces = pieces.filter(p => p.id !== enemy.id);
    renderPieces();

    if (ch4Step === 1 && enemy) {
        ch4Step = 2; selectedPiece = null;
        // 練習 2：炮(4,8) -> 漢軍(4,6) -> 楚營1(4,4) -> 楚軍(4,2) -> 楚營2(4,0)
        pieces = [
            { id: 'cannon', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '投石車', x: 4, y: 8 },
            { id: 'ally', type: 'obstacle', side: 'obstacle', avatar: '⚔️', char: '兵', name: '漢軍', x: 4, y: 6 },
            { id: 'camp1', type: 'pawn', side: 'black', avatar: '⛺', char: '營', name: '楚營1', x: 4, y: 4 },
            { id: 'enemy_mid', type: 'obstacle', side: 'obstacle', avatar: '🛡️', char: '卒', name: '楚軍', x: 4, y: 2 },
            { id: 'camp2', type: 'pawn', side: 'black', avatar: '⛺', char: '營', name: '楚營2', x: 4, y: 0 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第四關（練習 2/4）：炮台不分敵我';
        document.getElementById('quest-hint').innerText = '練習 2：先隔「漢軍(自己人)」轟掉楚營1，再隔「楚軍(敵人)」連環轟掉楚營2！';
        playDialogue(CH4_STORY.q1Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch4Step === 2 && enemy) {
        // 檢查是否還有殘存的楚營（共兩座楚營）
        const campsLeft = pieces.filter(p => p.side === 'black');
        if (campsLeft.length > 0) {
            document.getElementById('dialogue-text').innerText = '🔥【命中楚營 1！】接著繼續利用前方的「楚軍(敵人)」當炮台，一鼓作氣轟掉楚營 2！';
            return;
        }
        // 兩座楚營都轟掉後，進入練習 3！
        ch4Step = 3; selectedPiece = null;
        // 練習 3：左下角(1,7)出發，楚營在(6,2)；左邊(3,2)有1個炮台，下邊(6,5)(6,4)有2個炮台
        pieces = [
            { id: 'cannon', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '投石車', x: 1, y: 7 },
            { id: 'obs_left', type: 'obstacle', side: 'obstacle', avatar: '🪨', char: '石', name: '單石', x: 3, y: 2 },
            { id: 'obs_down1', type: 'obstacle', side: 'obstacle', avatar: '🪨', char: '石', name: '巨石', x: 6, y: 5 },
            { id: 'obs_down2', type: 'obstacle', side: 'obstacle', avatar: '🛡️', char: '盾', name: '楚盾', x: 6, y: 4 },
            { id: 't3', type: 'pawn', side: 'black', avatar: '⛺', char: '營', name: '楚營', x: 6, y: 2 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第四關（練習 3/4）：單架 vs 雙架';
        document.getElementById('quest-hint').innerText = '練習 3：楚營左邊有 1 個炮台、下邊有 2 個炮台！從左下角移動，找出能開炮的路線！';
        playDialogue(CH4_STORY.q2Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch4Step === 3 && enemy) {
        ch4Step = 4; selectedPiece = null;
        pieces = [
            { id: 'cannon', type: 'cannon', side: 'red', avatar: '💣', char: '炮', name: '投石車', x: 7, y: 8 },
            { id: 'obs4', type: 'obstacle', side: 'obstacle', avatar: '🪨', char: '石', name: '巨石', x: 4, y: 5 },
            { id: 't4', type: 'pawn', side: 'black', avatar: '🏇', char: '卒', name: '楚騎', x: 2, y: 5 }
        ];
        renderPieces();
        document.getElementById('chapter-title').innerText = '第四關（練習 4/4）：無架不打';
        document.getElementById('quest-hint').innerText = '練習 4：炮不能直接吃子！移到右側借巨石當炮台，橫向轟掉楚騎！';
        playDialogue(CH4_STORY.q3Done, () => { selectedPiece = pieces[0]; renderPieces(); });
    } else if (ch4Step === 4 && enemy) {
        selectedPiece = null; state = 'DONE'; renderPieces();
        document.getElementById('quest-hint').innerText = '✅ 第四關通關！已精通投石車（炮）的隔山打牛！';
        playDialogue(CH4_STORY.complete, startChapter5);
    }
}