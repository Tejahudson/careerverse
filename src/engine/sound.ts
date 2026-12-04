// Lightweight Web Audio API futuristic RPG sound synthesizer (zero external audio files needed)

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.06,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(540, 0.06, 'triangle', 0.045);
  }

  playAdvance() {
    this.tone(440, 0.08, 'sine', 0.05, 0);
    this.tone(660, 0.1, 'sine', 0.05, 0.06);
  }

  playMissionComplete() {
    this.tone(523.25, 0.14, 'triangle', 0.07, 0);
    this.tone(659.25, 0.14, 'triangle', 0.07, 0.1);
    this.tone(783.99, 0.18, 'triangle', 0.07, 0.2);
    this.tone(1046.5, 0.32, 'sine', 0.08, 0.3);
  }

  playLevelUp() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, 0.18, 'sine', 0.06, idx * 0.07);
    });
  }

  playUnlock() {
    this.tone(587.33, 0.12, 'sine', 0.06, 0);
    this.tone(880, 0.22, 'triangle', 0.07, 0.09);
  }
}

export const soundEngine = new SoundEngine();
