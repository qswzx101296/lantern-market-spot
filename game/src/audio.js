// Tiny synthesized sound effects with WebAudio — no audio files.
// A soft pentatonic chime rises with each difference found, a low buzz
// marks a wrong click, and a little arpeggio celebrates a finished level.
// The context is created lazily on the first user gesture, as browsers
// require, and everything is silent until then.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  /** Create/resume the audio context; call from any user gesture. */
  unlock() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      this.context = new AudioCtor();
    }
    if (this.context.state === 'suspended') this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One enveloped sine/triangle tone. */
  tone(frequency, { delay = 0, duration = 0.35, type = 'sine', gain = 0.16 } = {}) {
    if (!this.context || this.muted) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  /** Chime for the nth difference found (pentatonic ladder, C5 upwards). */
  found(index) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const note = scale[Math.min(index, scale.length - 1)];
    this.tone(note, { duration: 0.5, gain: 0.18 });
    this.tone(note * 2, { delay: 0.02, duration: 0.3, gain: 0.05 });
  }

  wrong() {
    this.tone(164.81, { duration: 0.22, type: 'triangle', gain: 0.14 });
    this.tone(155.56, { delay: 0.07, duration: 0.26, type: 'triangle', gain: 0.12 });
  }

  hint() {
    this.tone(1318.5, { duration: 0.4, gain: 0.08 });
    this.tone(1567.98, { delay: 0.12, duration: 0.45, gain: 0.07 });
  }

  click() {
    this.tone(880, { duration: 0.08, type: 'triangle', gain: 0.06 });
  }

  levelComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => {
      this.tone(note, { delay: i * 0.13, duration: 0.55, gain: 0.16 });
    });
  }

  finalFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((note, i) => {
      this.tone(note, { delay: i * 0.16, duration: 0.7, gain: 0.16 });
    });
  }
}
