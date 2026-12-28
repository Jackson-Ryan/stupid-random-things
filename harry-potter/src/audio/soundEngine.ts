export type MusicTrackId = 'hedwigs-theme' | 'hogwarts-great-hall' | 'diagon-mischief';

export interface TrackMeta {
  id: MusicTrackId;
  title: string;
  subtitle: string;
  file: string;
}

export const MUSIC_TRACKS: TrackMeta[] = [
  {
    id: 'hedwigs-theme',
    title: "Hedwig's Theme",
    subtitle: 'Orchestral Celesta & Strings',
    file: 'audio/hedwigs-theme.mp3',
  },
  {
    id: 'hogwarts-great-hall',
    title: 'Great Hall Nocturne',
    subtitle: 'Candlelit Harp & Flute Waltz',
    file: 'audio/hogwarts-great-hall.mp3',
  },
  {
    id: 'diagon-mischief',
    title: 'Diagon Mischief',
    subtitle: 'Sneaky Pizzicato & Bassoon',
    file: 'audio/diagon-mischief.mp3',
  },
];

type StateListener = () => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private trackId: MusicTrackId = 'hedwigs-theme';
  private isPlaying = false;
  private musicVolume = 0.42;
  private sfxEnabled = true;
  private fadeTimer: number | null = null;
  private fallbackTimer: number | null = null;
  private fallbackStep = 0;
  private listeners = new Set<StateListener>();

  subscribe(fn: StateListener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const el = new Audio();
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      const track = MUSIC_TRACKS.find((t) => t.id === this.trackId)!;
      el.src = `${import.meta.env.BASE_URL}${track.file}`;
      el.addEventListener('error', () => {
        // Fallback procedural celesta loop if MP3 is unreachable
        if (this.isPlaying) this.startFallbackLoop();
      });
      this.audioEl = el;
    }
    return this.audioEl;
  }

  getState() {
    return {
      trackId: this.trackId,
      isPlaying: this.isPlaying,
      musicVolume: this.musicVolume,
      sfxEnabled: this.sfxEnabled,
    };
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeVolumeTo(target: number, durationMs = 450, onDone?: () => void) {
    const el = this.audioEl;
    if (!el) {
      onDone?.();
      return;
    }
    this.clearFade();
    const start = el.volume;
    const steps = 16;
    let i = 0;
    this.fadeTimer = window.setInterval(() => {
      i += 1;
      const ratio = i / steps;
      el.volume = Math.max(0, Math.min(1, start + (target - start) * ratio));
      if (i >= steps) {
        this.clearFade();
        onDone?.();
      }
    }, Math.max(16, durationMs / steps));
  }

  private stopFallbackLoop() {
    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  private startFallbackLoop() {
    if (this.fallbackTimer !== null) return;
    const notes = [493.88, 659.25, 783.99, 739.99, 659.25, 987.77, 880, 739.99, 659.25, 783.99, 739.99, 622.25, 698.46, 493.88];
    this.fallbackTimer = window.setInterval(() => {
      if (!this.isPlaying) {
        this.stopFallbackLoop();
        return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const freq = notes[this.fallbackStep % notes.length];
      this.fallbackStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(this.musicVolume * 0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    }, 540);
  }

  async playMusic() {
    this.ensureContext();
    const el = this.ensureAudioEl();
    this.isPlaying = true;
    this.emit();
    if (!el) {
      this.startFallbackLoop();
      return;
    }
    this.stopFallbackLoop();
    try {
      await el.play();
      this.fadeVolumeTo(this.musicVolume, 650);
    } catch {
      this.startFallbackLoop();
    }
  }

  pauseMusic() {
    this.isPlaying = false;
    this.stopFallbackLoop();
    this.emit();
    if (!this.audioEl) return;
    this.fadeVolumeTo(0, 320, () => {
      if (!this.isPlaying && this.audioEl) this.audioEl.pause();
    });
  }

  toggleMusic() {
    if (this.isPlaying) this.pauseMusic();
    else void this.playMusic();
  }

  async setTrack(trackId: MusicTrackId) {
    if (this.trackId === trackId) return;
    this.trackId = trackId;
    const track = MUSIC_TRACKS.find((t) => t.id === trackId)!;
    const wasPlaying = this.isPlaying;
    this.emit();
    const el = this.ensureAudioEl();
    if (!el) return;
    if (wasPlaying) {
      this.fadeVolumeTo(0, 260, async () => {
        el.src = `${import.meta.env.BASE_URL}${track.file}`;
        el.load();
        try {
          await el.play();
          this.stopFallbackLoop();
          this.fadeVolumeTo(this.musicVolume, 550);
        } catch {
          this.startFallbackLoop();
        }
      });
    } else {
      el.src = `${import.meta.env.BASE_URL}${track.file}`;
      el.load();
    }
  }

  setVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.audioEl && this.isPlaying) {
      this.clearFade();
      this.audioEl.volume = this.musicVolume;
    }
    this.emit();
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) this.playClick();
    this.emit();
  }

  // ----- Magical Web Audio SFX -----
  playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonic = [587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1318.5];
    const base = pentatonic[Math.floor(Math.random() * pentatonic.length)];

    [1, 1.5, 2].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(base * mult, now + idx * 0.024);
      osc.frequency.exponentialRampToValueAtTime(base * mult * 1.03, now + idx * 0.024 + 0.24);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.024);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.07 : 0.032, now + idx * 0.024 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.024 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.024);
      osc.stop(now + idx * 0.024 + 0.38);
    });
  }

  playHover() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046 + Math.random() * 260, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.015, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playParchment() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.42);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.6;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  playWandSwish(core = 'phoenix') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const coreKey = core.toLowerCase();
    const toneFreq = coreKey.includes('phoenix')
      ? 659.25
      : coreKey.includes('dragon')
        ? 392.0
        : coreKey.includes('unicorn')
          ? 783.99
          : coreKey.includes('thestral')
            ? 293.66
            : coreKey.includes('veela')
              ? 880.0
              : 523.25;

    // Air whoosh
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin((i / len) * Math.PI), 1.6);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(380, now);
    filt.frequency.exponentialRampToValueAtTime(1950, now + 0.14);
    filt.frequency.exponentialRampToValueAtTime(520, now + 0.28);
    filt.Q.value = 2.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.11, now);
    noise.connect(filt);
    filt.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);

    // Core chime
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = coreKey.includes('dragon') ? 'sawtooth' : 'sine';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    osc.frequency.setValueAtTime(toneFreq, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(toneFreq * 1.5, now + 0.26);
    og.gain.setValueAtTime(0.0001, now + 0.04);
    og.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(lp);
    lp.connect(og);
    og.connect(ctx.destination);
    osc.start(now + 0.04);
    osc.stop(now + 0.46);
  }

  playSpell(spellKey = 'lumos') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const key = spellKey.toLowerCase();

    const profiles: Record<string, { freqs: number[]; type: OscillatorType; dur: number; sweep?: number }> = {
      lumos: { freqs: [523.25, 783.99, 1046.5, 1567.98], type: 'sine', dur: 0.72, sweep: 1.06 },
      nox: { freqs: [440, 293.66, 196], type: 'triangle', dur: 0.52, sweep: 0.75 },
      patronum: { freqs: [523.25, 659.25, 783.99, 987.77, 1318.5], type: 'sine', dur: 1.05, sweep: 1.04 },
      expelliarmus: { freqs: [440, 622.25, 220], type: 'sawtooth', dur: 0.42, sweep: 0.65 },
      stupefy: { freqs: [330, 146.83], type: 'sawtooth', dur: 0.36, sweep: 0.5 },
      leviosa: { freqs: [392, 493.88, 587.33, 783.99], type: 'triangle', dur: 0.68, sweep: 1.18 },
      alohomora: { freqs: [587.33, 739.99, 880, 1174.66], type: 'triangle', dur: 0.48, sweep: 1.0 },
      avada: { freqs: [130.81, 185, 92.5], type: 'sawtooth', dur: 0.65, sweep: 0.42 },
      accio: { freqs: [261.63, 392, 523.25, 783.99], type: 'sine', dur: 0.55, sweep: 1.35 },
      protego: { freqs: [349.23, 523.25, 698.46], type: 'triangle', dur: 0.58, sweep: 1.02 },
      colovaria: { freqs: [523.25, 659.25, 783.99, 1046.5], type: 'triangle', dur: 0.56, sweep: 1.15 },
      rictusempra: { freqs: [659.25, 880, 783.99, 1046.5], type: 'triangle', dur: 0.45, sweep: 1.12 },
    };

    const p = profiles[key] ?? profiles.lumos;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = p.type === 'sawtooth' ? 1400 : 3200;
    lp.connect(ctx.destination);

    p.freqs.forEach((f, idx) => {
      const t0 = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(f, t0);
      if (p.sweep) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, f * p.sweep), t0 + p.dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(p.type === 'sawtooth' ? 0.055 : 0.075, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.dur);
      osc.connect(gain);
      gain.connect(lp);
      osc.start(t0);
      osc.stop(t0 + p.dur + 0.05);
    });
  }

  playFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [392.0, 493.88, 587.33, 783.99, 987.77];
    chord.forEach((freq, i) => {
      const t = now + i * 0.095;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  playPortalWhoosh() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 493.88, 659.25, 987.77].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.7, now + i * 0.035);
      osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + i * 0.035 + 0.36);
      g.gain.setValueAtTime(0.0001, now + i * 0.035);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.035 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.035 + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.48);
    });
  }
}

export const soundEngine = new SoundEngine();
