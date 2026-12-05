const SETTINGS_KEY = 'tgb_audio_settings_v2';

export type BgmTrackId =
  | 'speakeasy_jazz'
  | 'high_roller'
  | 'tycoon_waltz'
  | 'cyber_synth'
  | 'sakura_koto'
  | 'christmas_bells';

export interface BgmTrackDef {
  id: BgmTrackId;
  emoji: string;
  name: string;
  subtitle: string;
  themeLabel: string;
  bpm: number;
}

export const BGM_TRACKS: BgmTrackDef[] = [
  {
    id: 'speakeasy_jazz',
    emoji: '🎷',
    name: '1920s Speakeasy Jazz',
    subtitle: 'แจ๊สบาร์ลับนุ่มๆ เบสเดินจังหวะ + เปียโน Rhodes',
    themeLabel: 'ประจำธีม Wall Street VIP',
    bpm: 96,
  },
  {
    id: 'high_roller',
    emoji: '🎰',
    name: 'High Roller Bossa Lounge',
    subtitle: 'บอสซาโนวาคึกคัก สดใส ฟีลคาสิโนมาเก๊า/โมนาโก',
    themeLabel: 'ประจำธีม Crimson Royale',
    bpm: 112,
  },
  {
    id: 'tycoon_waltz',
    emoji: '🥂',
    name: 'Tycoon Champagne Waltz',
    subtitle: 'วอลทซ์ 3/4 หรูหรา เสียงกระดิ่งแชมเปญสไตล์เจ้าสัว',
    themeLabel: 'ประจำธีม Obsidian Marble',
    bpm: 104,
  },
  {
    id: 'cyber_synth',
    emoji: '⚡',
    name: 'Neon Stock Synthwave',
    subtitle: 'ซินธ์เวฟเบสพัลส์ไซเบอร์พังก์ + อาร์เปจจิโอนีออนปี 2099',
    themeLabel: 'ประจำธีม Cyberpunk 2099',
    bpm: 116,
  },
  {
    id: 'sakura_koto',
    emoji: '🌸',
    name: 'Midnight Tokyo Koto Lo-Fi',
    subtitle: 'เสียงพิณโคโตะสเกลญี่ปุ่นนุ่มลึก + บีตโลไฟบ่อนลับโตเกียว',
    themeLabel: 'ประจำธีม Sakura Yakuza',
    bpm: 84,
  },
  {
    id: 'christmas_bells',
    emoji: '🎄',
    name: 'Christmas Sleigh Bells Jazz',
    subtitle: 'แจ๊สคริสต์มาสอบอุ่น + เสียงกระดิ่งเลื่อนและระฆังทอง',
    themeLabel: 'ประจำธีม Christmas Gala',
    bpm: 108,
  },
];

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  voiceEnabled: boolean;
  bgmVolume: number;
  sfxVolume: number;
  voiceVolume: number;
  trackId: BgmTrackId;
}

const DEFAULT_SETTINGS: AudioSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  voiceEnabled: true,
  bgmVolume: 0.55,
  sfxVolume: 0.75,
  voiceVolume: 0.9,
  trackId: 'speakeasy_jazz',
};

/**
 * Web Audio API Sound FX + 6-Track Theme-Matched Procedural BGM Engine.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings;
  private bgmGain: GainNode | null = null;
  private bgmTimer: ReturnType<typeof setInterval> | null = null;
  private bgmStep = 0;
  private bgmIntensity: 'chill' | 'tense' = 'chill';
  private noiseBuffer: AudioBuffer | null = null;
  private activeVoiceAudio: HTMLAudioElement | null = null;
  private voiceToken = 0;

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
        voiceEnabled:
          typeof parsed.voiceEnabled === 'boolean'
            ? parsed.voiceEnabled
            : DEFAULT_SETTINGS.voiceEnabled,
        bgmVolume:
          typeof parsed.bgmVolume === 'number'
            ? Math.max(0, Math.min(1, parsed.bgmVolume))
            : DEFAULT_SETTINGS.bgmVolume,
        sfxVolume:
          typeof parsed.sfxVolume === 'number'
            ? Math.max(0, Math.min(1, parsed.sfxVolume))
            : DEFAULT_SETTINGS.sfxVolume,
        voiceVolume:
          typeof parsed.voiceVolume === 'number'
            ? Math.max(0, Math.min(1, parsed.voiceVolume))
            : DEFAULT_SETTINGS.voiceVolume,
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

  public setVoiceEnabled(enabled: boolean): void {
    this.settings.voiceEnabled = enabled;
    this.saveSettings();
    if (!enabled) {
      this.stopVoice();
    }
  }

  public setVoiceVolume(vol: number): void {
    this.settings.voiceVolume = Math.max(0, Math.min(1, vol));
    if (this.settings.voiceVolume > 0 && !this.settings.voiceEnabled) {
      this.settings.voiceEnabled = true;
    }
    if (this.activeVoiceAudio) {
      this.activeVoiceAudio.volume = this.settings.voiceVolume;
    }
    this.saveSettings();
  }

  public stopVoice(): void {
    this.voiceToken += 1;
    if (this.activeVoiceAudio) {
      try {
        this.activeVoiceAudio.pause();
        this.activeVoiceAudio.src = '';
      } catch {
        // ignore
      }
      this.activeVoiceAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  /**
   * Picks a female Thai voice for offline fallback (explicitly excluding male Pattara/Niwat).
   */
  public getPreferredThaiFemaleVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    const thaiVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith('th')
    );
    if (thaiVoices.length === 0) return null;

    const femalePriority = ['premwadee', 'kanya', 'achara', 'google', 'female'];
    for (const kw of femalePriority) {
      const hit = thaiVoices.find((v) => v.name.toLowerCase().includes(kw));
      if (hit) return hit;
    }
    const nonMale = thaiVoices.find(
      (v) =>
        !v.name.toLowerCase().includes('niwat') &&
        !v.name.toLowerCase().includes('pattara') &&
        !v.name.toLowerCase().includes('male')
    );
    return nonMale ?? null;
  }

  /**
   * Speaks soft, natural female Thai audio via our cached /api/tts endpoint!
   * Supports long sentences via automatic chunking and clean onEnd callbacks.
   */
  public speakThai(
    text: string,
    opts?: {
      rate?: number;
      pitch?: number;
      force?: boolean;
      onEnd?: () => void;
    }
  ): void {
    if (
      !opts?.force &&
      (!this.settings.voiceEnabled || this.settings.voiceVolume <= 0.001)
    ) {
      opts?.onEnd?.();
      return;
    }
    if (typeof window === 'undefined') {
      opts?.onEnd?.();
      return;
    }

    this.stopVoice();
    const myToken = this.voiceToken;
    const clean = text.trim();
    if (!clean) {
      opts?.onEnd?.();
      return;
    }

    // Split text into natural chunks <= 165 chars for crisp TTS delivery
    const chunks: string[] = [];
    let remaining = clean;
    while (remaining.length > 165) {
      let cut = remaining.lastIndexOf(' ', 165);
      if (cut < 40) cut = 165;
      chunks.push(remaining.slice(0, cut).trim());
      remaining = remaining.slice(cut).trim();
    }
    if (remaining) chunks.push(remaining);

    const playChunk = (idx: number) => {
      if (this.voiceToken !== myToken) return;
      if (idx >= chunks.length) {
        opts?.onEnd?.();
        return;
      }

      const url = `/api/tts?q=${encodeURIComponent(chunks[idx])}`;
      const audio = new Audio(url);
      audio.volume = Math.max(
        0,
        Math.min(1, this.settings.voiceVolume || 0.85)
      );
      audio.playbackRate = Math.max(0.85, Math.min(1.2, opts?.rate ?? 1.02));
      this.activeVoiceAudio = audio;

      audio.onended = () => {
        if (this.voiceToken !== myToken) return;
        this.activeVoiceAudio = null;
        playChunk(idx + 1);
      };
      audio.onerror = () => {
        if (this.voiceToken !== myToken) return;
        this.activeVoiceAudio = null;
        // Offline fallback to browser female TTS if available
        this.speakOfflineFallback(chunks.slice(idx).join(' '), myToken, opts);
      };

      audio.play().catch(() => {
        if (this.voiceToken !== myToken) return;
        this.activeVoiceAudio = null;
        opts?.onEnd?.();
      });
    };

    playChunk(0);
  }

  private speakOfflineFallback(
    text: string,
    token: number,
    opts?: { rate?: number; pitch?: number; onEnd?: () => void }
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      opts?.onEnd?.();
      return;
    }
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'th-TH';
      utter.volume = Math.max(0, Math.min(1, this.settings.voiceVolume || 0.85));
      utter.rate = opts?.rate ?? 0.96;
      utter.pitch = 1.25;
      const femaleVoice = this.getPreferredThaiFemaleVoice();
      if (femaleVoice) utter.voice = femaleVoice;
      utter.onend = () => {
        if (this.voiceToken === token) opts?.onEnd?.();
      };
      utter.onerror = () => {
        if (this.voiceToken === token) opts?.onEnd?.();
      };
      synth.speak(utter);
    } catch {
      opts?.onEnd?.();
    }
  }

  public announceSkill(
    kind: string,
    targetName?: string,
    isMeTarget = false
  ): void {
    switch (kind) {
      case 'DRAW_TWO':
        this.speakThai(
          isMeTarget
            ? 'ระวังนะคะ คุณกำลังโดนโจมตี บวกสองค่ะ'
            : targetName
              ? `โจมตีบวกสอง ใส่ ${targetName} ค่ะ`
              : 'โจมตี บวกสองค่ะ',
          { rate: 1.0, pitch: 1.14 }
        );
        break;
      case 'STOP':
        this.speakThai('ขัดขวางค่ะ ไม่ให้ผ่านนะคะ', { rate: 1.02, pitch: 1.15 });
        break;
      case 'BM_5_STOP':
        this.speakThai('ยัดซองสั่งเบรกค่ะ', { rate: 1.0, pitch: 1.12 });
        break;
      case 'MIRROR':
        this.speakThai(
          isMeTarget
            ? 'ระวังนะคะ สกิลถูกสะท้อนกลับมาหาคุณค่ะ'
            : targetName
              ? `สะท้อนกลับ โยนใส่ ${targetName} ค่ะ`
              : 'สะท้อนกลับค่ะ',
          { rate: 1.0, pitch: 1.14 }
        );
        break;
      case 'STEAL':
        this.speakThai(
          isMeTarget
            ? 'ระวังนะคะ มีคนจะสุ่มขโมยการ์ดคุณค่ะ'
            : targetName
              ? `สุ่มขโมยการ์ดจาก ${targetName} ค่ะ`
              : 'สุ่มขโมยการ์ดค่ะ'
        );
        break;
      case 'BM_4_STEAL':
        this.speakThai(
          isMeTarget
            ? 'ระวังนะคะ มีคนจ้างนักสืบมาแอบฉกการ์ดคุณค่ะ'
            : targetName
              ? `จ้างนักสืบแอบฉกการ์ดจาก ${targetName} ค่ะ`
              : 'จ้างนักสืบแอบฉกการ์ดค่ะ'
        );
        break;
      case 'FAVOR':
        this.speakThai(
          isMeTarget
            ? 'มีคนขอการ์ดจากคุณหนึ่งใบค่ะ'
            : targetName
              ? `ขอการ์ดหนึ่งใบจาก ${targetName} ค่ะ`
              : 'ขอการ์ดหนึ่งใบค่ะ'
        );
        break;
      case 'SKIP':
        this.speakThai('ข้ามเทิร์นค่ะ');
        break;
      case 'REVERSE':
        this.speakThai('ย้อนกลับทิศทางค่ะ');
        break;
      case 'SHUFFLE':
        this.speakThai('สับกองใหม่ค่ะ');
        break;
      case 'SEE_FUTURE':
        this.speakThai('แอบดูโผสามใบบนค่ะ');
        break;
      case 'DISCARD_ALL':
        this.speakThai('ล้างบางทั้งโต๊ะเลยค่ะ', { rate: 1.0, pitch: 1.14 });
        break;
      case 'MIMIC':
        this.speakThai('ก๊อปปี้สกิลค่ะ');
        break;
      case 'BOTTOM_DRAW':
        this.speakThai('แอบจั่วใต้กองค่ะ');
        break;
      default:
        break;
    }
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

  /**
   * Switches active BGM track. If `respectMute` is true (e.g. auto-switched by theme),
   * does not force-unmute if the user explicitly turned BGM off.
   */
  public setTrack(trackId: BgmTrackId, respectMute = false): void {
    if (!BGM_TRACKS.some((t) => t.id === trackId)) return;
    const changed = this.settings.trackId !== trackId;
    this.settings.trackId = trackId;
    if (!respectMute) {
      this.settings.bgmEnabled = true;
    }
    this.saveSettings();
    if (this.settings.bgmEnabled && (changed || !this.bgmTimer)) {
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

    const track =
      BGM_TRACKS.find((t) => t.id === this.settings.trackId) ?? BGM_TRACKS[0];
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
        case 'high_roller':
          this.stepHighRollerBossa(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'tycoon_waltz':
          this.stepTycoonWaltz(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'cyber_synth':
          this.stepCyberSynth(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'sakura_koto':
          this.stepSakuraKoto(this.ctx, this.bgmGain, stepIdx);
          break;
        case 'christmas_bells':
          this.stepChristmasBells(this.ctx, this.bgmGain, stepIdx);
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

  // Track 1: 1920s Speakeasy Jazz (Wall Street VIP)
  private stepSpeakeasyJazz(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime + (step % 2 === 1 ? 0.042 : 0);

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

  // Track 2: High Roller Bossa Lounge (Crimson Royale)
  private stepHighRollerBossa(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime;

    const bass = [
      87.31, 0, 0, 130.81, 87.31, 0, 0, 130.81,
      98.0, 0, 0, 146.83, 98.0, 0, 0, 146.83,
      82.41, 0, 0, 123.47, 82.41, 0, 0, 123.47,
      110.0, 0, 0, 82.41, 110.0, 0, 98.0, 0,
    ];
    const bossaHits = new Set([0, 3, 6, 10, 12, 16, 19, 22, 26, 28]);
    const barChords: number[][] = [
      [349.23, 440.0, 523.25, 659.25],
      [293.66, 392.0, 493.88, 659.25],
      [329.63, 392.0, 493.88, 587.33],
      [277.18, 392.0, 440.0, 523.25],
    ];
    const bar = Math.floor(step / 8);

    if (bass[step]) this.playBassNote(ctx, dest, bass[step], t, 0.42);
    this.playBrushHat(ctx, dest, t, step % 2 === 0 ? 0.045 : 0.022);
    if (bossaHits.has(step)) {
      barChords[bar].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.008, 0.45, 0.032, 'triangle')
      );
    }
  }

  // Track 3: Tycoon Champagne Waltz 3/4 (Obsidian Marble)
  private stepTycoonWaltz(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 24;
    const bar = Math.floor(step / 6);
    const beatInBar = step % 6;
    const t = ctx.currentTime;

    const barRoots = [130.81, 110.0, 87.31, 98.0];
    const barChords: number[][] = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [261.63, 349.23, 440.0, 523.25],
      [246.94, 349.23, 392.0, 493.88],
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

    if (beatInBar === 0) this.playBassNote(ctx, dest, barRoots[bar], t, 0.55);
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

  // Track 4: Neon Stock Synthwave (Cyberpunk 2099 — Am - F - C - G)
  private stepCyberSynth(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const bar = Math.floor(step / 8);
    const t = ctx.currentTime;

    const barBass = [55.0, 43.65, 65.41, 49.0]; // A1, F1, C2, G1
    const arpPatterns: number[][] = [
      [220.0, 261.63, 329.63, 440.0, 329.63, 261.63, 329.63, 493.88], // Am9
      [174.61, 220.0, 261.63, 349.23, 261.63, 220.0, 261.63, 329.63], // Fmaj7
      [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 392.0, 493.88], // Cmaj7
      [196.0, 246.94, 293.66, 392.0, 293.66, 246.94, 293.66, 440.0], // G6
    ];

    // Driving 8th-note pulsing synth bass
    this.playSynthBass(ctx, dest, barBass[bar] * (step % 2 === 1 ? 2 : 1), t);

    // Shimmering neon arpeggio
    const arpFreq = arpPatterns[bar][step % 8];
    this.playWarmKey(ctx, dest, arpFreq, t, 0.24, 0.036, 'sawtooth', 1200);

    // Retro electronic snare/hat on 2 & 4
    if (step % 4 === 2) {
      this.playBrushHat(ctx, dest, t, 0.07);
    }
  }

  // Track 5: Midnight Tokyo Koto Lo-Fi (Sakura Yakuza — Japanese In-sen pentatonic D-Eb-G-A-C)
  private stepSakuraKoto(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime;

    const subBass: Record<number, number> = {
      0: 73.42, // D2
      8: 77.78, // Eb2
      16: 65.41, // C2
      24: 55.0, // A1
    };
    const kotoMelody: Record<number, number> = {
      0: 587.33, // D5
      3: 622.25, // Eb5
      6: 587.33, // D5
      8: 440.0, // A4
      11: 392.0, // G4
      14: 311.13, // Eb4
      16: 293.66, // D4
      18: 392.0, // G4
      20: 440.0, // A4
      22: 523.25, // C5
      24: 587.33, // D5
      27: 523.25, // C5
      30: 440.0, // A4
    };

    if (subBass[step]) {
      this.playBassNote(ctx, dest, subBass[step], t, 1.4);
    }
    if (kotoMelody[step]) {
      this.playKotoPluck(ctx, dest, kotoMelody[step], t);
    }
    // Gentle wooden clack / lo-fi hat
    if (step % 4 === 2) {
      this.playBrushHat(ctx, dest, t, 0.032);
    }
  }

  // Track 6: Christmas Sleigh Bells Jazz (Christmas VIP Gala)
  private stepChristmasBells(
    ctx: AudioContext,
    dest: AudioNode,
    globalStep: number
  ): void {
    const step = globalStep % 32;
    const t = ctx.currentTime + (step % 2 === 1 ? 0.025 : 0);

    const bass = [
      130.81, 0, 98.0, 0, 130.81, 0, 110.0, 0,
      110.0, 0, 82.41, 0, 110.0, 0, 98.0, 0,
      87.31, 0, 130.81, 0, 87.31, 0, 73.42, 0,
      98.0, 0, 146.83, 0, 123.47, 0, 98.0, 0,
    ];
    const chords: Record<number, number[]> = {
      0: [261.63, 329.63, 392.0, 493.88], // Cmaj7
      8: [220.0, 261.63, 329.63, 392.0], // Am7
      16: [293.66, 349.23, 440.0, 523.25], // Dm7
      24: [246.94, 293.66, 392.0, 440.0], // G9
    };
    // Sparkling festive glockenspiel holiday motif
    const bells: Record<number, number> = {
      0: 659.25, // E5
      2: 659.25, // E5
      4: 659.25, // E5
      8: 659.25, // E5
      10: 783.99, // G5
      12: 523.25, // C5
      14: 587.33, // D5
      16: 659.25, // E5
      20: 698.46, // F5
      22: 698.46, // F5
      24: 659.25, // E5
      26: 587.33, // D5
      28: 783.99, // G5
      30: 587.33, // D5
    };

    if (bass[step]) this.playBassNote(ctx, dest, bass[step], t, 0.45);
    if (chords[step]) {
      chords[step].forEach((f, i) =>
        this.playWarmKey(ctx, dest, f, t + i * 0.012, 0.9, 0.032, 'sine')
      );
    }
    if (bells[step]) {
      this.playBellChime(ctx, dest, bells[step], t);
    }
    // Crisp festive sleigh bells shimmer on every quarter beat!
    if (step % 2 === 0) {
      this.playSleighBell(ctx, dest, t, step % 4 === 2 ? 0.065 : 0.038);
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

  private playSynthBass(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, startTime);
    filter.frequency.exponentialRampToValueAtTime(180, startTime + 0.22);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.16, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.24);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + 0.26);
  }

  private playKotoPluck(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    // Subtle Japanese string bend on attack
    osc.frequency.setValueAtTime(freq * 0.985, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.035);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, startTime);
    filter.frequency.exponentialRampToValueAtTime(600, startTime + 0.65);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.13, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.72);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc.stop(startTime + 0.76);
  }

  private playBellChime(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.22, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.075, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + 0.6);
    overtone.stop(startTime + 0.6);
  }

  private playSleighBell(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    volume: number
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(8400, startTime);
    bp.Q.setValueAtTime(4.5, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(dest);

    src.start(startTime);
    src.stop(startTime + 0.12);
  }

  private playWarmKey(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    wave: OscillatorType,
    cutoff = 1450
  ): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, startTime);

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
