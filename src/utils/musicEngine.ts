// Procedural Web Audio API gentle music-box & warm pad melody (zero external files / zero 404s)

const MELODY_NOTES_HZ = [
  // Gentle Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4 -> C7 arpeggio
  349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
  293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
  233.08, 349.23, 440.0, 587.33, 440.0, 349.23,
  261.63, 349.23, 392.0, 523.25, 392.0, 329.63,
];

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playNote(freq: number, durationSec: number, volume = 0.08): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  }

  public playBloomChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.masterGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.05);
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5];
    chimeNotes.forEach((hz, idx) => {
      window.setTimeout(() => {
        this.playNote(hz, 1.1, 0.075);
      }, idx * 70);
    });
  }

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (this.playing) return true;
    this.playing = true;
    this.masterGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.25);

    const scheduleStep = () => {
      if (!this.playing) return;
      const freq = MELODY_NOTES_HZ[this.step % MELODY_NOTES_HZ.length];
      this.playNote(freq, 1.45, 0.075);
      if (this.step % 6 === 0) {
        // Soft bass warmth
        this.playNote(freq * 0.5, 2.2, 0.045);
      }
      this.step += 1;
    };

    scheduleStep();
    this.timerId = window.setInterval(scheduleStep, 580);
    return true;
  }

  public pause(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const musicEngine = new AmbientMusicEngine();
