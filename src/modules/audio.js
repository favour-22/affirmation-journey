import gsap from 'gsap';
import { motionState } from './motion.js';

const AUDIO_SRC =
  'https://organimo.com/wp-content/themes/organimo/resources/assets/audio/audio.webm?v=1796299528527';
const BASE_VOLUME = 0.35;

export class AudioManager {
  constructor() {
    this.el = new Audio(AUDIO_SRC);
    this.el.loop = true;
    this.el.preload = 'auto';
    this.el.volume = 0;
    this.unlocked = false;
    this.muted = false;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.el.play().catch(() => {});
    gsap.to(this.el, { volume: BASE_VOLUME, duration: 2.5, ease: 'sine.out' });
  }

  /** Brief, gentle swell in volume — call when an affirmation reveals. */
  swell(intensity = 1) {
    if (!this.unlocked || this.muted) return;
    const amt = motionState.reduced ? intensity * 0.4 : intensity;
    gsap.killTweensOf(this.el, 'volume');
    gsap.to(this.el, {
      volume: Math.min(1, BASE_VOLUME + 0.18 * amt),
      duration: 1.2,
      ease: 'sine.out',
      onComplete: () => {
        gsap.to(this.el, { volume: BASE_VOLUME, duration: 2, ease: 'sine.inOut' });
      },
    });
  }

  setMuted(muted) {
    this.muted = muted;
    this.el.muted = muted;
  }

  dispose() {
    gsap.killTweensOf(this.el);
    this.el.pause();
    this.el.src = '';
  }
}
