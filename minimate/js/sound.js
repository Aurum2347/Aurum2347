/* Звуки WebAudio и переключатель звука */
'use strict';
let audioCtx = null;
let soundEnabled = true;
try {
    soundEnabled = localStorage.getItem('minimate-sound') !== 'off';
} catch (e) {
    soundEnabled = true;
}
function ensureAudio() {
    if (!audioCtx) {
        const AudioClass = window.AudioContext || window.webkitAudioContext;
        if (AudioClass) audioCtx = new AudioClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function playTone(opts) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const from = opts.from !== undefined ? opts.from : 440;
    const to = opts.to !== undefined ? opts.to : from;
    const duration = opts.duration !== undefined ? opts.duration : 0.1;
    const type = opts.type !== undefined ? opts.type : 'square';
    const volume = opts.volume !== undefined ? opts.volume : 0.05;
    const delay = opts.delay !== undefined ? opts.delay : 0;
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t0 + duration);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
}
function playNoise(opts) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const duration = opts.duration !== undefined ? opts.duration : 0.15;
    const volume = opts.volume !== undefined ? opts.volume : 0.03;
    const from = opts.from !== undefined ? opts.from : 800;
    const to = opts.to !== undefined ? opts.to : 1600;
    const delay = opts.delay !== undefined ? opts.delay : 0;
    const t0 = audioCtx.currentTime + delay;
    const frames = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, frames, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(to, t0 + duration);
    filter.Q.value = 1;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
}
function playClick() {
    playTone({ from: 220, to: 110, duration: 0.08, type: 'square', volume: 0.05 });
}
function playToggle() {
    playTone({ from: 330, to: 440, duration: 0.07, type: 'square', volume: 0.045 });
    playTone({ from: 660, to: 660, duration: 0.05, type: 'square', volume: 0.03, delay: 0.06 });
}
function playOpen() {
    playTone({ from: 300, to: 600, duration: 0.12, type: 'triangle', volume: 0.06 });
    playNoise({ duration: 0.12, volume: 0.02, from: 600, to: 1400 });
}
function playClose() {
    playTone({ from: 500, to: 240, duration: 0.12, type: 'triangle', volume: 0.06 });
    playNoise({ duration: 0.12, volume: 0.02, from: 1400, to: 500 });
}
function playPage() {
    playNoise({ duration: 0.18, volume: 0.035, from: 400, to: 1200 });
    playTone({ from: 180, to: 240, duration: 0.1, type: 'square', volume: 0.04, delay: 0.02 });
}
function playSlide() {
    playNoise({ duration: 0.14, volume: 0.03, from: 900, to: 1800 });
}
function playZoomIn() {
    playTone({ from: 420, to: 840, duration: 0.07, type: 'sine', volume: 0.05 });
}
function playZoomOut() {
    playTone({ from: 840, to: 420, duration: 0.07, type: 'sine', volume: 0.05 });
}
function playSuccess() {
    playTone({ from: 660, to: 660, duration: 0.09, type: 'sine', volume: 0.05 });
    playTone({ from: 880, to: 880, duration: 0.12, type: 'sine', volume: 0.05, delay: 0.09 });
}
function playError() {
    playTone({ from: 160, to: 110, duration: 0.18, type: 'sawtooth', volume: 0.05 });
}
function playSecret() {
    [523, 659, 784, 1046].forEach((f, i) => {
        playTone({ from: f, to: f, duration: 0.1, type: 'square', volume: 0.045, delay: i * 0.09 });
    });
}
const SOUND_ON_SVG = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
const SOUND_OFF_SVG = '<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>';
const soundToggle = document.getElementById('soundToggle');
function updateSoundIcon() {
    soundToggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    soundToggle.innerHTML = soundEnabled ? SOUND_ON_SVG : SOUND_OFF_SVG;
    soundToggle.classList.toggle('muted', !soundEnabled);
}
soundToggle.onclick = () => {
    soundEnabled = !soundEnabled;
    try {
        localStorage.setItem('minimate-sound', soundEnabled ? 'on' : 'off');
    } catch (e) {}
    updateSoundIcon();
    showToast(soundEnabled ? t('sound_on') : t('sound_off'), 'info');
};
updateSoundIcon();
document.addEventListener('click', (e) => {
    if (e.target.closest('.mc-btn, .lang-btn, .sort-trigger, .gallery-action-btn, .video-btn, .icon-btn, .search-clear, .version-btn')) {
        playClick();
    }
}, true);
