const SETTINGS_KEY = 'tgb_audio_settings_v2';

export type BgmTrackId =
  | 'speakeasy_jazz'
  | 'midnight_noir'
  | 'high_roller'
  | 'tycoon_waltz';

export interface BgmTrackDef {
  id: BgmTrackId;
  emoji: string;
  name: string;
  subtitle: string;
  bpm: number;
}

export const BGM_TRACKS: BgmTrackDef[] = [
  {
    id: 'speakeasy_jazz',
    emoji: '🎷',
    name: '1920s Speakeasy Jazz',
    subtitle: 'แจ๊สบาร์ลับนุ่มๆ เบสเดินจังหวะ + เปียโน Rhodes',
    bpm: 96,
  },
  {
    id: 'midnight_noir',
    emoji: '🕵️',
    name: 'Midnight Wall Street Noir',
    subtitle: 'โทนลึกลับสายดาร์ก คอร์ดไมเนอร์หม่นๆ ฟีลหักหลังในห้องลับ',
    bpm: 80,
  },
  {
    id: 'high_roller',
    emoji: '🎰',
    name: 'High Roller Bossa Lounge',
    subtitle: 'จังหวะบอสซาโนวาคึกคัก สดใส ฟีลคาสิโน VIP',
    bpm: 112,
  },
  {
    id: 'tycoon_waltz',
    emoji: '🥂',
    name: 'Tycoon Champagne Waltz',
    subtitle: 'วอลทซ์ 3/4 หรูหรา กรุ๊งกริ๊งสไตล์งานเลี้ยงเจ้าสัว',
    bpm: 104,
  },
];

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  /** 0.0 to 1.0 */
  bgmVolume: number;
  /** 0.0 to 1.0 */
  sfxVolume: number;
  trackId: BgmTrackId;
}

const DEFAULT_SETTINGS: AudioSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  bgmVolume: 0.55,
  sfxVolume: 0.75,
  trackId: 'speakeasy_jazz',
};

/**
 * Web Audio API Sound FX + 4-Track Procedural Wall Street Lounge BGM Engine.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings;
  private bgmGain: GainNode | null = null;
  private bgmTimer: ReturnType<typeof setInterval> | null = null;
  private bgmStep = 0;
  private bgmIntensity: 'chill' | 'tense' = 'chill';
  private noiseBuffer: AudioBuffer | null = null;

  constructor() {
    this.settings = this.loadSettings();
  }

  private loadSettings(): AudioSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<AudioSettings>;
      const validTrack = BGM_TRACKS.some((t) => t.id === parsed.trackId)
        ? (parsed.trackId as BgmTrackId)
        : DEFAULT_SETTINGS.trackId;
      return {
        bgmEnabled:
          typeof parsed.bgmEnabled === 'boolean'
            ? parsed.bgmEnabled
            : DEFAULT_SETTINGS.bgmEnabled,
        sfxEnabled:
          typeof parsed.sfxEnabled === 'boolean'
            ? parsed.sfxEnabled
            : DEFAULT_SETTINGS.sfxEnabled,
        bgmVolume:
          typeof parsed.bgmVolume === 'number'
            ? Math.max(0, Math.min(1, parsed.bgmVolume))
            : DEFAULT_SETTINGS.bgmVolume,
        sfxVolume:
          typeof parsed.sfxVolume === 'number'
            ? Math.max(0, Math.min(1, parsed.sfxVolume))
            : DEFAULT_SETTINGS.sfxVolume,
        trackId: validTrack,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public isMuted(): boolean {
    return !this.settings.bgmEnabled && !this.settings.sfxEnabled;
  }

  public setMuted(m: boolean): void {
    this.settings.bgmEnabled = !m;
    this.settings.sfxEnabled = !m;
    this.saveSettings();
    if (this.settings.bgmEnabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  public isBgmEnabled(): boolean {
    return this.settings.bgmEnabled;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.settings.bgmEnabled = enabled;
    this.saveSettings();
    if (enabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.settings.sfxEnabled = enabled;
    this.saveSettings();
  }

  public setBgmVolume(vol: number): void {
    this.settings.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.settings.bgmVolume > 0 && !this.settings.bgmEnabled) {
      this.settings.bgmEnabled = true;
      this.startBgm();
    }
    this.saveSettings();
    this.updateBgmGain();
  }

  public setSfxVolume(vol: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.settings.sfxVolume > 0 && !this.settings.sfxEnabled) {
      this.settings.sfxEnabled = true;
    }
    this.saveSettings();
  }

  public setTrack(trackId: BgmTrackId): void {
    if (!BGM_TRACKS.some((t) => t.id === trackId)) return;
    const changed = this.settings.trackId !== trackId;
    this.settings.trackId = trackId;
    this.settings.bgmEnabled = true;
    this.saveSettings();
    if (changed || !this.bgmTimer) {
      this.stopBgm();
      this.bgmStep = 0;
      this.startBgm();
    }
  }

  public setBgmIntensity(mode: 'chill' | 'tense'): void {
    this.bgmIntensity = mode;
  }

  public unlockAndStartBgm(): void {
    if (this.settings.bgmEnabled) {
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

  private getSfxCtx(): AudioContext | null {
    if (!this.settings.sfxEnabled || this.settings.sfxVolume <= 0.001) return null;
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
    const target =
      !this.settings.bgmEnabled || this.settings.bgmVolume <= 0.001
        ? 0.0001
        : this.settings.bgmVolume * 0.42;
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }

  public startBgm(): void {
    if (!this.settings.bgmEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    if (!this.bgmGain) {
      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.bgmGain.connect(ctx.destination);
    }
    this.updateBgmGain();

    if (this.bgmTimer) return;

    const track = BGM_TRACKS.find((t) => t.id === this.settings.trackId) ?? BGM_TRACKS[0];
    // Eighth-note step interval derived from track BPM
    const stepMs = Math.round((60 / track.bpm / 2) * 1000);

    this.bgmTimer = setInterval(() => {
      if (
        !this.ctx ||
        !this.bgmGain ||
        !this.settings.bgmEnabled ||
        this.settings.bgmVolume <= 0.001
      ) {
        return;
      }
      if (this.ctx.state !== 'running') return;

      const stepIdx = this.bgmStep;
      this.bgmStep += 1;

      switch (this.settings.trackId) {
        case 'speakeasy_jazz':
          this.stepSpeakeasyJazz(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'midnight_noir':
          this.stepMidnightNoir(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'high_roller':
          this.stepHighRollerBossa(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'tycoon_waltz':
          this.stepTycoonWaltz(this.ctx, this.bgmGain, stepIdx);
          break;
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

  // Track 1: 1920s Speakeasy Jazz (ii9 - V13 - Imaj9 - VI7alt)
  private stepSpeakeasyJazz(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const swing = step % 2 === 1 ? 0.042 : 0;
    const t = ctx.currentTime + swing;

    const bass = [
      73.42, 0, 87.31, 0, 98.0, 0, 103.83, 0,
      98.0, 0, 123.47, 0, 110.0, 0, 98.0, 0,
      65.41, 0, 82.41, 0, 98.0, 0, 110.0, 0,
      110.0, 0, 103.83, 0, 98.0, 0, 82.41, 0,
    ];
    const chords: Record<number, number[]> = {
      0: [293.66, 349.23, 440.0, 523.25],
      5: [293.66, 349.23, 440.0, 659.25],
      8: [246.94, 349.23, 440.0, 523.25],
      14: [246.94, 349.23, 415.3, 523.25],
      16: [246.94, 329.63, 392.0, 587.33],
      21: [246.94, 329.63, 440.0, 587.33],
      24: [220.0, 277.18, 392.0, 466.16],
      29: [220.0, 277.18, 392.0, 523.25],
    };
    const melody: Record<number, number> = {
      2: 659.25,
      6: 587.33,
      10: 523.25,
      12: 493.88,
      18: 587.33,
      22: 659.25,
      26: 523.25,
      30: 493.88,
    };

    if (bass[step]) this.playBassNote(ctx, dest, bass[step], t, 0.52);
    if (step % 2 === 0 || step % 4 === 3) {
      this.playBrushHat(ctx, dest, t, step % 2 === 0 ? 0.055 : 0.032);
    }
    if (chords[step]) {
      chords[step].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.014, 0.78, 0.038, 'sine')
      );
    }
    if (melody[step] && (this.bgmIntensity === 'tense' || globalStep % 64 >= 32)) {
      this.playWarmKey(ctx, dest, melody[step], t + 0.02, 0.48, 0.03, 'triangle');
    }
  }

  // Track 2: Midnight Wall Street Noir (Cm9 - Abmaj7 - Fm9 - G7#5)
  private stepMidnightNoir(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime + (step % 2 === 1 ? 0.03 : 0);

    const bass = [
      65.41, 0, 0, 77.78, 98.0, 0, 0, 0,
      51.91, 0, 0, 65.41, 77.78, 0, 0, 0,
      87.31, 0, 0, 77.78, 65.41, 0, 0, 0,
      98.0, 0, 92.5, 0, 87.31, 0, 73.42, 0,
    ];
    const chords: Record<number, number[]> = {
      0: [261.63, 311.13, 392.0, 466.16, 587.33], // Cm9
      8: [207.65, 261.63, 311.13, 392.0], // Abmaj7
      16: [174.61, 207.65, 261.63, 311.13, 392.0], // Fm9
      24: [196.0, 246.94, 311.13, 349.23], // G7#5
    };
    const noirBell: Record<number, number> = {
      4: 587.33,
      6: 523.25,
      12: 466.16,
      20: 392.0,
      26: 466.16,
      28: 493.88,
    };

    if (bass[step]) this.playBassNote(ctx, dest, bass[step], t, 0.85);
    if (step % 4 === 0) this.playBrushHat(ctx, dest, t, 0.035);
    if (chords[step]) {
      chords[step].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.025, 1.4, 0.028, 'sine')
      );
    }
    if (noirBell[step]) {
      this.playWarmKey(ctx, dest, noirBell[step], t, 0.9, 0.032, 'triangle');
    }
  }

  // Track 3: High Roller Bossa Lounge (Fmaj9 - G13 - Em7 - A7b13)
  private stepHighRollerBossa(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime;

    // Classic Bossa bass groove (1, & of 2, 3, & of 4)
    const bass = [
      87.31, 0, 0, 130.81, 87.31, 0, 0, 130.81,
      98.0, 0, 0, 146.83, 98.0, 0, 0, 146.83,
      82.41, 0, 0, 123.47, 82.41, 0, 0, 123.47,
      110.0, 0, 0, 82.41, 110.0, 0, 98.0, 0,
    ];
    // Clave syncopated chord stabs
    const bossaHits = new Set([0, 3, 6, 10, 12, 16, 19, 22, 26, 28]);
    const barChords: number[][] = [
      [349.23, 440.0, 523.25, 659.25], // Fmaj7
      [293.66, 392.0, 493.88, 659.25], // G13
      [329.63, 392.0, 493.88, 587.33], // Em7
      [277.18, 392.0, 440.0, 523.25], // A7#9
    ];
    const bar = Math.floor(step / 8);

    if (bass[step]) this.playBassNote(ctx, dest, bass[step], t, 0.42);
    // Crisp bossa shaker every eighth
    this.playBrushHat(ctx, dest, t, step % 2 === 0 ? 0.045 : 0.022);
    if (bossaHits.has(step)) {
      barChords[bar].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.008, 0.45, 0.032, 'triangle')
      );
    }
  }

  // Track 4: Tycoon Champagne Waltz (3/4 Time — 24 eighth steps = 4 bars of 6)
  private stepTycoonWaltz(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 24;
    const bar = Math.floor(step / 6);
    const beatInBar = step % 6; // 0 = Beat 1 (oom), 2 = Beat 2 (pah), 4 = Beat 3 (pah)
    const t = ctx.currentTime;

    const barRoots = [130.81, 110.0, 87.31, 98.0]; // C - Am - F - G7
    const barChords: number[][] = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [261.63, 349.23, 440.0, 523.25], // Fmaj7
      [246.94, 349.23, 392.0, 493.88], // G7
    ];
    const waltzChimes: Record<number, number> = {
      0: 659.25,
      2: 783.99,
      4: 1046.5,
      6: 659.25,
      8: 587.33,
      10: 523.25,
      12: 698.46,
      14: 659.25,
      16: 587.33,
      18: 587.33,
      20: 493.88,
      22: 587.33,
    };

    if (beatInBar === 0) {
      this.playBassNote(ctx, dest, barRoots[bar], t, 0.55);
    }
    if (beatInBar === 2 || beatInBar === 4) {
      barChords[bar].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.01, 0.36, 0.032, 'sine')
      );
      this.playBrushHat(ctx, dest, t, 0.028);
    }
    if (waltzChimes[step]) {
      this.playWarmKey(ctx, dest, waltzChimes[step], t, 0.55, 0.026, 'sine');
    }
  }

  private playBassNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.3, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private playWarmKey(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    wave: OscillatorType
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.022);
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
    const ctx = this.getSfxCtx();
    if (!ctx) return;
    const scaledVol = volume * (this.settings.sfxVolume * 1.35);
    if (scaledVol <= 0.0005) return;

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
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.012);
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
