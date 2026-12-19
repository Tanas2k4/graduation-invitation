// Lightweight procedural ambient piano pad using Web Audio API (no external mp3 required)
class AmbientPianoEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private step = 0;

  // Warm nostalgic progression: Fmaj7 -> Cmaj7 -> Dm7 -> Bbmaj7 (frequencies in Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63, 440.0],
    [130.81, 196.0, 246.94, 329.63, 392.0],
    [146.83, 220.0, 261.63, 349.23, 440.0],
    [116.54, 174.61, 220.0, 293.66, 349.23],
  ];

  private readonly melodyPattern = [0, 2, 4, 3, 2, 1, 3, 2];

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start(): void {
    if (this.isPlaying) return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.isPlaying = true;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.14, this.ctx.currentTime + 0.8);
    }

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const chordIndex = Math.floor(this.step / 8) % this.chords.length;
      const noteIdx = this.melodyPattern[this.step % this.melodyPattern.length];
      const chord = this.chords[chordIndex];
      const freq = chord[noteIdx % chord.length];

      this.playPianoNote(freq, this.step % 8 === 0 ? 1.0 : 0.65);
      if (this.step % 8 === 0) {
        this.playPianoNote(chord[0] * 0.5, 0.55);
      }

      this.step += 1;
      this.timerId = window.setTimeout(tick, 540);
    };

    tick();
  }

  private playPianoNote(freq: number, velocity: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 2.4);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.28 * velocity, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = 0.2;

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.9);
    harmonic.stop(now + 2.9);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
    }
  }
}

export const ambientPiano = new AmbientPianoEngine();
