import { GRADUATION_CONFIG } from '../data/graduationConfig';

/**
 * Dual-mode background music player:
 * 1. Plays local MP3 placed at `public/music.mp3` (e.g., Thanh Xuân - Da LAB Piano cover)
 *    with smooth fade-in / fade-out and seamless looping.
 * 2. Gracefully falls back to a warm reverbed Web Audio piano ballad if `public/music.mp3`
 *    hasn't been added yet so the sound toggle always works cleanly.
 */
class BackgroundMusicEngine {
  private audioEl: HTMLAudioElement | null = null;
  private mp3Failed = false;
  private fadeRaf: number | null = null;

  // Fallback warm piano Web Audio state
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private timerId: number | null = null;
  private step = 0;

  private isPlaying = false;

  // Nostalgic warm ballad progression (C -> G/B -> Am7 -> Em7 -> Fmaj7 -> C/E -> Dm7 -> Gsus4)
  private readonly chords: number[][] = [
    [130.81, 196.0, 261.63, 329.63, 392.0],
    [123.47, 196.0, 246.94, 293.66, 392.0],
    [110.0, 164.81, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63, 440.0],
    [164.81, 196.0, 261.63, 329.63, 392.0],
    [146.83, 220.0, 261.63, 293.66, 349.23],
    [196.0, 246.94, 261.63, 293.66, 392.0],
  ];

  private readonly pattern = [0, 1, 2, 4, 3, 2, 1, 3];

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (!this.mp3Failed && GRADUATION_CONFIG.musicUrl) {
      this.startMp3();
    } else {
      this.startFallbackPiano();
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.stopMp3();
    this.stopFallbackPiano();
  }

  private startMp3(): void {
    if (!this.audioEl) {
      const el = new Audio(GRADUATION_CONFIG.musicUrl);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;

      el.addEventListener('error', () => {
        // File public/music.mp3 not present yet -> switch seamlessly to warm piano fallback
        this.mp3Failed = true;
        if (this.isPlaying) {
          this.startFallbackPiano();
        }
      });

      this.audioEl = el;
    }

    const el = this.audioEl;
    el.play()
      .then(() => {
        if (this.isPlaying) {
          this.fadeAudioVolume(el, 0.55, 900);
        }
      })
      .catch(() => {
        if (this.isPlaying && this.mp3Failed) {
          this.startFallbackPiano();
        }
      });
  }

  private stopMp3(): void {
    if (!this.audioEl) return;
    const el = this.audioEl;
    this.fadeAudioVolume(el, 0, 420, () => {
      if (!this.isPlaying) {
        el.pause();
      }
    });
  }

  private fadeAudioVolume(
    el: HTMLAudioElement,
    targetVol: number,
    durationMs: number,
    onDone?: () => void
  ): void {
    if (this.fadeRaf !== null) {
      cancelAnimationFrame(this.fadeRaf);
      this.fadeRaf = null;
    }

    const startVol = el.volume;
    const startTime = performance.now();

    const stepFade = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(stepFade);
      } else {
        this.fadeRaf = null;
        onDone?.();
      }
    };

    this.fadeRaf = requestAnimationFrame(stepFade);
  }

  private buildRoomReverb(ctx: AudioContext): ConvolverNode {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * 2.2);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.45;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private startFallbackPiano(): void {
    if (this.timerId !== null) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;

      this.reverbNode = this.buildRoomReverb(this.ctx);
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.42;

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      wetGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.15, this.ctx.currentTime + 0.9);
    }

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const chordIndex = Math.floor(this.step / 8) % this.chords.length;
      const noteIdx = this.pattern[this.step % this.pattern.length];
      const chord = this.chords[chordIndex];
      const freq = chord[noteIdx % chord.length];

      this.playWarmNote(freq, this.step % 8 === 0 ? 0.95 : 0.62);
      if (this.step % 8 === 0) {
        this.playWarmNote(chord[0] * 0.5, 0.52);
      }

      this.step += 1;
      this.timerId = window.setTimeout(tick, 470);
    };

    tick();
  }

  private playWarmNote(freq: number, velocity: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + 2.6);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24 * velocity, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.9);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.16;

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 3.0);
    overtone.stop(now + 3.0);
  }

  private stopFallbackPiano(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.45);
    }
  }
}

export const ambientPiano = new BackgroundMusicEngine();
