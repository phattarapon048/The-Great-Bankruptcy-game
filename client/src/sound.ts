const MUTE_KEY = 'tgb_muted_v1';

class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    let saved = false;
    try {
      saved = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      saved = false;
    }
    this.muted = saved;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    try {
      localStorage.setItem(MUTE_KEY, m ? '1' : '0');
    } catch {
      // ignore
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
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
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCardPlay(): void {
    this.tone(360, 0.09, 'triangle', 0.14, 0, 580);
    this.tone(620, 0.08, 'sine', 0.09, 0.04, 780);
  }

  public playDraw(): void {
    this.tone(240, 0.11, 'triangle', 0.12, 0, 420);
  }

  public playStopInterrupt(): void {
    // Dramatic executive veto buzzer
    this.tone(220, 0.18, 'sawtooth', 0.14, 0, 140);
    this.tone(165, 0.24, 'square', 0.11, 0.09, 110);
  }

  public playMirror(): void {
    // Shimmering bounce-back ping
    this.tone(520, 0.1, 'sine', 0.13, 0, 960);
    this.tone(960, 0.15, 'triangle', 0.12, 0.08, 1280);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 920 : 660, 0.05, 'square', urgent ? 0.09 : 0.05);
  }

  public playBlackMarket(): void {
    // Luxury gold coin clink
    this.tone(1180, 0.11, 'sine', 0.12, 0, 1480);
    this.tone(1560, 0.16, 'triangle', 0.1, 0.08, 1760);
  }

  public playBankruptcyAlarm(): void {
    // Dramatic stock crash descending siren + low boom
    this.tone(640, 0.22, 'sawtooth', 0.14, 0, 260);
    this.tone(520, 0.25, 'sawtooth', 0.14, 0.2, 180);
    this.tone(110, 0.45, 'sawtooth', 0.18, 0.35, 42);
  }

  public playDefuseSuccess(): void {
    // Relief major triad arpeggio
    this.tone(523.25, 0.14, 'triangle', 0.13, 0);
    this.tone(659.25, 0.14, 'triangle', 0.13, 0.1);
    this.tone(783.99, 0.25, 'triangle', 0.14, 0.2);
  }

  public playVictoryFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, i === notes.length - 1 ? 0.5 : 0.16, 'triangle', 0.14, i * 0.12);
    });
  }

  public playReaction(): void {
    this.tone(540, 0.07, 'sine', 0.08, 0, 820);
  }
}

export const sound = new SoundManager();
