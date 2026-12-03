import gsap from 'gsap';
import './style.css';
import { motionState } from './modules/motion.js';
import { runLoader } from './modules/loader.js';
import { AudioManager } from './modules/audio.js';
import { AffirmationScene } from './modules/scene3d.js';
import { startAffirmationLoop } from './modules/affirmations.js';
import { initOrientationGuard } from './modules/orientation.js';

const els = {
  loading: document.getElementById('loading-screen'),
  loadingBar: document.getElementById('loading-bar'),
  loadingPercent: document.getElementById('loading-percent'),
  intro: document.getElementById('intro-screen'),
  beginBtn: document.getElementById('begin-btn'),
  experience: document.getElementById('experience-section'),
  canvas: document.getElementById('webgl'),
  affirmationText: document.getElementById('affirmation-text'),
  affirmationRef: document.getElementById('affirmation-ref'),
  muteBtn: document.getElementById('mute-btn'),
};

const audio = new AudioManager();
let scene = null;
let affirmationLoop = null;

initOrientationGuard();

function showScreen(el) {
  el.classList.add('is-visible');
  el.removeAttribute('inert');
}

function hideScreen(el) {
  el.classList.remove('is-visible');
  el.setAttribute('inert', '');
}

async function boot() {
  await runLoader({
    onProgress: (pct) => {
      els.loadingPercent.textContent = `${pct}%`;
      els.loadingBar.style.transform = `scaleX(${pct / 100})`;
    },
  });
  hideScreen(els.loading);
  showScreen(els.intro);
}

els.beginBtn.addEventListener('click', () => {
  audio.unlock();
  hideScreen(els.intro);
  beginExperience();
});

function beginExperience() {
  showScreen(els.experience);

  scene = new AffirmationScene(els.canvas);
  scene.start();

  affirmationLoop = startAffirmationLoop(
    { textEl: els.affirmationText, refEl: els.affirmationRef },
    {
      onReveal: () => {
        audio.swell(1);
        if (!motionState.reduced && scene) {
          gsap.fromTo(
            scene.particles.material,
            { opacity: 0.85 },
            { opacity: 1, duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' },
          );
        }
      },
    },
  );
}

els.muteBtn.addEventListener('click', () => {
  const nowMuted = els.muteBtn.getAttribute('aria-pressed') !== 'true';
  audio.setMuted(nowMuted);
  els.muteBtn.setAttribute('aria-pressed', String(nowMuted));
  els.muteBtn.textContent = nowMuted ? '🔇' : '🔈';
});

function teardown() {
  scene?.dispose();
  affirmationLoop?.stop();
  audio.dispose();
}

window.addEventListener('pagehide', teardown);

if (import.meta.hot) {
  import.meta.hot.dispose(teardown);
}

boot();
