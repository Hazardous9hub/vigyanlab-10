// Procedural Web Audio API sound synthesizer (adapted from Reactivity Arena, zero external MP3s)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.tone(540, 0.06, 'triangle', 0.05);
  }

  public correct() {
    this.tone(523.25, 0.14, 'sine', 0.07, 0);
    this.tone(659.25, 0.18, 'sine', 0.08, 0.08);
  }

  public wrong() {
    this.tone(210, 0.16, 'sawtooth', 0.045, 0);
    this.tone(175, 0.2, 'sawtooth', 0.04, 0.1);
  }

  public victory() {
    this.tone(523.25, 0.12, 'triangle', 0.07, 0);
    this.tone(659.25, 0.12, 'triangle', 0.07, 0.09);
    this.tone(783.99, 0.16, 'triangle', 0.08, 0.18);
    this.tone(1046.5, 0.28, 'sine', 0.09, 0.28);
  }
}

export const soundFX = new SoundEngine();
