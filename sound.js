let audioCtx = null;
let soundOn = true;
let bgmTimer = null;

// 初始化音效引擎（需在玩家第一次點擊後啟動）
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

// 在頂部導覽列加入「🔊 音效開關」按鈕
function initSoundBtn() {
    const nav = document.getElementById('chapter-nav');
    if (!nav || document.getElementById('sound-toggle-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'sound-toggle-btn';
    btn.className = 'nav-btn';
    btn.style.borderColor = '#f1c40f';
    btn.style.color = '#f1c40f';
    btn.innerText = '🔊 音效：開';
    btn.onclick = () => {
        soundOn = !soundOn;
        btn.innerText = soundOn ? '🔊 音效：開' : '🔇 音效：關';
        if (soundOn) { initAudio(); startAncientBGM(); }
        else { stopAncientBGM(); }
    };
    nav.appendChild(btn);
}
window.addEventListener('DOMContentLoaded', () => setTimeout(initSoundBtn, 100));

// 1. 清脆木質「落子聲」
function playMoveSound() {
    if (!soundOn) return;
    initAudio();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(65, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.09);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.09);
}

// 2. 厚重戰鼓「吃子聲」
function playCaptureSound() {
    if (!soundOn) return;
    initAudio();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(38, audioCtx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.9, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.28);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.28);
}

// 3. 急促「冷箭警告聲」
function playWarnSound() {
    if (!soundOn) return;
    initAudio();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(680, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.24);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.24);
}

// 4. 古風五聲音階背景旋律（宮商角徵羽：C D E G A）
const PENTA_NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 293.66];
let noteIdx = 0;

function startAncientBGM() {
    if (bgmTimer || !soundOn) return;
    bgmTimer = setInterval(() => {
        if (!soundOn || !audioCtx) return;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(PENTA_NOTES[noteIdx % PENTA_NOTES.length], audioCtx.currentTime);
        gain.gain.setValueAtTime(0.045, audioCtx.currentTime); // 柔和不吵耳的古琴音量
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.1);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + 1.15);
        noteIdx++;
    }, 1200);
}

function stopAncientBGM() {
    clearInterval(bgmTimer);
    bgmTimer = null;
}

// 玩家第一次點擊畫面任意處時自動啟動古風背景音
window.addEventListener('click', () => {
    if (soundOn) { initAudio(); startAncientBGM(); }
}, { once: true });