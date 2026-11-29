// ============================================================================
// Motor de Áudio Oficial v2.3 (MP3s Reais + Fallback WebAudio Suave)
// ============================================================================
import { getAssetUrl } from './assets.js';

class SoundEngine {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.bgm = null;
    this.bgmKey = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgm && !this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.bgm) {
      if (this.muted) this.bgm.pause();
      else this.bgm.play().catch(() => {});
    }
    return this.muted;
  }

  playBgm(key) {
    if (this.bgmKey === key && this.bgm) {
      if (!this.muted && this.bgm.paused) this.bgm.play().catch(() => {});
      return;
    }
    const url = getAssetUrl(key);
    if (!url) return;
    if (this.bgm) {
      try { this.bgm.pause(); } catch {}
    }
    this.bgmKey = key;
    const a = new Audio(url);
    a.loop = true;
    a.volume = 0.28;
    this.bgm = a;
    if (!this.muted) a.play().catch(() => {});
  }

  playSfx(key, vol = 0.5) {
    if (this.muted) return;
    const url = getAssetUrl(key);
    if (url) {
      try {
        const a = new Audio(url);
        a.volume = vol;
        a.play().catch(() => {});
        return;
      } catch {}
    }
    this.beep(480, 0.08, 'triangle', 0.08);
  }

  beep(freq, dur = 0.08, type = 'sine', vol = 0.08, endFreq = null) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch {}
  }

  click()     { this.playSfx('sfx_click', 0.42); }
  shoot()     { this.playSfx('sfx_shoot', 0.52); }
  explode(big){ this.playSfx('sfx_explode', big ? 0.72 : 0.48); }
  pow()       { this.playSfx('sfx_pow', 0.68); }
  heal()      { this.playSfx('sfx_heal', 0.52); }
  ice()       { this.playSfx('sfx_ice', 0.55); }
  tick()      { this.playSfx('sfx_tick', 0.35); }
  turn()      { this.playSfx('sfx_turn', 0.45); }
  forgeOk()   { this.playSfx('sfx_forge_ok', 0.6); }
  forgeFail() { this.playSfx('sfx_forge_fail', 0.55); }
  victory()   { this.playSfx('sfx_victory', 0.65); }
  defeat()    { this.playSfx('sfx_defeat', 0.62); }
}

export const AudioSys = new SoundEngine();
