const MUTE_KEY = 'tgb_muted_v1';
const BGM_KEY = 'tgb_bgm_v1';

/**
 * Web Audio API Sound FX + Procedural 1920s Speakeasy Lounge Jazz BGM Engine.
 * Zero external audio files — instant playback, offline-ready, Render-friendly.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean;
  private bgmEnabled: boolean;
  private bgmGain: GainNode | null = null;
  private bgmTimer: ReturnType<typeof setInterval> | null = null;
  private bgmStep = 0;
  private bgmIntensity: 'chill' | 'tense' = 'chill';
  private noiseBuffer: AudioBuffer | null = null;

  constructor() {
    let savedMute = false;
    let savedBgm = true;
    try {
      savedMute = localStorage.getItem(MUTE_KEY) === '1';
      const rawBgm = localStorage.getItem(BGM_KEY);
      savedBgm = rawBgm === null ? true : rawBgm === '1';
    } catch {
      savedMute = false;
      savedBgm = true;
    }
    this.muted = savedMute;
    this.bgmEnabled = savedBgm;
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
    this.updateBgmGain();
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    try {
      localStorage.setItem(BGM_KEY, enabled ? '1' : '0');
    } catch {
      // ignore
    }
    if (enabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  public setBgmIntensity(mode: 'chill' | 'tense'): void {
    this.bgmIntensity = mode;
  }

  /** Call on first user click/tap to unlock AudioContext and start BGM if enabled */
  public unlockAndStartBgm(): void {
    if (this.bgmEnabled) {
      this.startBgm();
    }
  }

  private ensureCtx(): AudioContext | null {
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

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    return this.ensureCtx();
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private updateBgmGain(): void {
    if (!this.bgmGain || !this.ctx) return;
    const target = this.muted || !this.bgmEnabled ? 0.0001 : 0.22;
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
  }

  public startBgm(): void {
    if (!this.bgmEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    if (!this.bgmGain) {
      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.bgmGain.connect(ctx.destination);
    }
    this.updateBgmGain();

    if (this.bgmTimer) return;

    // 1920s VIP Poker Lounge Jazz Progression (ii9 - V13 - Imaj9 - VI7b9 in C/Am minor-lounge vibe)
    // Walking bass (Hz) across 16 eighth-note beats per 2-bar cycle -> 32 steps total
    const walkingBass = [
      // Bar 1: Dm9
      73.42, 0, 87.31, 0, 98.0, 0, 103.83, 0,
      // Bar 2: G13
      98.0, 0, 123.47, 0, 110.0, 0, 98.0, 0,
      // Bar 3: Cmaj9
      65.41, 0, 82.41, 0, 98.0, 0, 110.0, 0,
      // Bar 4: A7alt (turnaround back to Dm9)
      110.0, 0, 103.83, 0, 98.0, 0, 82.41, 0,
    ];

    const pianoChords: Record<number, number[]> = {
      0: [293.66, 349.23, 440.0, 523.25], // Dm7
      5: [293.66, 349.23, 440.0, 659.25], // Dm9 syncopated comp
      8: [246.94, 349.23, 440.0, 523.25], // G13 voicings
      14: [246.94, 349.23, 415.3, 523.25], // G7b13
      16: [246.94, 329.63, 392.0, 587.33], // Cmaj9
      21: [246.94, 329.63, 440.0, 587.33], // C6/9 comp
      24: [220.0, 277.18, 392.0, 466.16], // A7b9
      29: [220.0, 277.18, 392.0, 523.25], // A7#9 turnaround
    };

    const melodyNotes: Record<number, number> = {
      2: 659.25,
      6: 587.33,
      10: 523.25,
      12: 493.88,
      18: 587.33,
      22: 659.25,
      26: 523.25,
      30: 493.88,
    };

    // ~96 BPM eighth note = ~312ms per step
    const stepMs = 310;
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
      if (this.ctx.state !== 'running') return;

      const step = this.bgmStep % 32;
      this.bgmStep += 1;

      // Subtle jazz swing offset on off-beats
      const swingDelay = step % 2 === 1 ? 0.045 : 0;
      const t = this.ctx.currentTime + swingDelay;

      // 1. Warm Upright Double Bass
      const bassFreq = walkingBass[step];
      if (bassFreq > 0) {
        this.playBassNote(this.ctx, this.bgmGain, bassFreq, t);
      }

      // 2. Soft Brushed Jazz Hi-Hat Ride Pattern (ding - ding-da - ding)
      const isQuarter = step % 2 === 0;
      const isSkipBeat = step % 4 === 3;
      if (isQuarter || isSkipBeat) {
        this.playBrushHat(this.ctx, this.bgmGain, t, isQuarter ? 0.055 : 0.032);
      }

      // 3. Mellow Rhodes / Lounge Piano Chord Comping
      const chord = pianoChords[step];
      if (chord) {
        chord.forEach((f, idx) => {
          this.playRhodesNote(
            this.ctx!,
            this.bgmGain!,
            f,
            t + idx * 0.014,
            0.78,
            0.036
          );
        });
      }

      // 4. Occasional Velvet Mute-Trumpet / Vibraphone Accent Melody
      const mel = melodyNotes[step];
      if (mel && (this.bgmIntensity === 'tense' || this.bgmStep % 64 >= 32)) {
        this.playRhodesNote(
          this.ctx,
          this.bgmGain,
          this.bgmIntensity === 'tense' ? mel * 0.5 : mel,
          t + 0.02,
          0.5,
          0.028
        );
      }
    }, stepMs);
  }

  public stopBgm(): void {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.updateBgmGain();
  }

  private playBassNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.28, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.52);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + 0.56);
  }

  private playRhodesNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playBrushHat(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    volume: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6500, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);

    src.start(startTime);
    src.stop(startTime + 0.1);
  }

  // ==================== SOUND EFFECTS ====================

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
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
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
    this.tone(220, 0.18, 'sawtooth', 0.14, 0, 140);
    this.tone(165, 0.24, 'square', 0.11, 0.09, 110);
  }

  public playMirror(): void {
    this.tone(520, 0.1, 'sine', 0.13, 0, 960);
    this.tone(960, 0.15, 'triangle', 0.12, 0.08, 1280);
  }

  public playTick(urgent = false): void {
    this.tone(urgent ? 920 : 660, 0.05, 'square', urgent ? 0.09 : 0.05);
  }

  public playBlackMarket(): void {
    this.tone(1180, 0.11, 'sine', 0.12, 0, 1480);
    this.tone(1560, 0.16, 'triangle', 0.1, 0.08, 1760);
  }

  public playBankruptcyAlarm(): void {
    this.tone(640, 0.22, 'sawtooth', 0.14, 0, 260);
    this.tone(520, 0.25, 'sawtooth', 0.14, 0.2, 180);
    this.tone(110, 0.45, 'sawtooth', 0.18, 0.35, 42);
  }

  public playDefuseSuccess(): void {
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
