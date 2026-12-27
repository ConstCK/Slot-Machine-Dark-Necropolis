export type SoundName =
  | 'click'
  | 'spin'
  | 'reelStops'
  | 'win'
  | 'bigWin'
  | 'megaWin'
  | 'legendaryWin'
  | 'scatter'
  | 'freeSpins'
  | 'retrigger'
  | 'curse'
  | 'stickyWild'
  | 'featureEnd'
  | 'noFunds';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  if (audioContext === null) {
    const Ctor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor === undefined) {
      return null;
    }
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') {
    void audioContext.resume();
  }
  return audioContext;
}

interface ToneOptions {
  readonly freq: number;
  readonly duration: number;
  readonly delay?: number;
  readonly type?: OscillatorType;
  readonly gain?: number;
  readonly endFreq?: number;
}

function tone(context: AudioContext, options: ToneOptions): void {
  const { freq, duration, delay = 0, type = 'sine', gain = 0.08, endFreq } = options;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const amp = context.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
  }

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.025, duration / 4));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(amp);
  amp.connect(context.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

function whoosh(context: AudioContext, duration: number, gain: number, filterFreq: number): void {
  const frames = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < frames; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }

  const source = context.createBufferSource();
  source.buffer = buffer;

  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(filterFreq, context.currentTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, filterFreq * 0.35), context.currentTime + duration);

  const amp = context.createGain();
  amp.gain.setValueAtTime(gain, context.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);

  source.connect(filter);
  filter.connect(amp);
  amp.connect(context.destination);
  source.start();
}

export function playSound(name: SoundName): void {
  const context = getAudioContext();
  if (context === null) {
    return;
  }

  switch (name) {
    case 'click':
      tone(context, { freq: 520, endFreq: 430, duration: 0.06, type: 'triangle', gain: 0.05 });
      break;
    case 'spin':
      whoosh(context, 0.36, 0.06, 1100);
      tone(context, { freq: 150, endFreq: 85, duration: 0.32, type: 'sawtooth', gain: 0.022 });
      break;
    case 'reelStops':
      [0, 1, 2, 3, 4].forEach((reel) => {
        const delay = reel * 0.1;
        tone(context, {
          freq: 220 - reel * 16,
          endFreq: 72,
          duration: 0.14,
          delay,
          type: 'triangle',
          gain: 0.085 - reel * 0.006,
        });
        tone(context, {
          freq: 440 - reel * 28,
          endFreq: 180,
          duration: 0.05,
          delay,
          type: 'square',
          gain: 0.016,
        });
      });
      break;
    case 'curse':
      tone(context, { freq: 196, endFreq: 392, duration: 0.4, type: 'sine', gain: 0.05 });
      tone(context, { freq: 294, endFreq: 587, duration: 0.4, type: 'triangle', gain: 0.028, delay: 0.06 });
      break;
    case 'stickyWild':
      tone(context, { freq: 146.83, endFreq: 110, duration: 0.5, type: 'sine', gain: 0.06 });
      tone(context, { freq: 220, endFreq: 329.63, duration: 0.42, type: 'triangle', gain: 0.035, delay: 0.05 });
      tone(context, { freq: 659.25, duration: 0.3, type: 'sine', gain: 0.022, delay: 0.16 });
      break;
    case 'scatter':
      [523.25, 659.25, 783.99].forEach((freq, index) => {
        tone(context, { freq, duration: 0.26, delay: index * 0.09, type: 'triangle', gain: 0.075 });
      });
      break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        tone(context, { freq, duration: 0.26, delay: index * 0.075, type: 'triangle', gain: 0.07 });
      });
      break;
    case 'bigWin':
      tone(context, { freq: 110, endFreq: 55, duration: 0.5, type: 'sawtooth', gain: 0.05 });
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, index) => {
        tone(context, { freq, duration: 0.38, delay: index * 0.085, type: 'sawtooth', gain: 0.038 });
        tone(context, { freq: freq * 2, duration: 0.4, delay: index * 0.085 + 0.02, type: 'sine', gain: 0.03 });
      });
      tone(context, { freq: 1567.98, duration: 0.5, delay: 0.55, type: 'triangle', gain: 0.03 });
      tone(context, { freq: 2093, duration: 0.55, delay: 0.64, type: 'sine', gain: 0.02 });
      break;
    case 'megaWin':
      tone(context, { freq: 82, endFreq: 41, duration: 0.7, type: 'sawtooth', gain: 0.06 });
      [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, index) => {
        const delay = index * 0.075;
        tone(context, { freq, duration: 0.45, delay, type: 'triangle', gain: 0.065 });
        tone(context, { freq: freq * 2, duration: 0.35, delay: delay + 0.015, type: 'sine', gain: 0.025 });
      });
      [1046.5, 1318.51, 1567.98, 2093].forEach((freq, index) => {
        tone(context, { freq, duration: 0.7, delay: 0.75 + index * 0.09, type: 'sine', gain: 0.03 });
      });
      break;
    case 'legendaryWin':
      tone(context, { freq: 65.41, endFreq: 32.7, duration: 0.9, type: 'sawtooth', gain: 0.07 });
      [
        [261.63, 329.63, 392],
        [293.66, 369.99, 440],
        [329.63, 415.3, 493.88],
        [349.23, 440, 523.25, 698.46],
      ].forEach((chord, chordIndex) => {
        chord.forEach((freq) => {
          tone(context, { freq, duration: 0.55, delay: chordIndex * 0.22, type: 'triangle', gain: 0.045 });
          tone(context, {
            freq: freq * 1.005,
            duration: 0.55,
            delay: chordIndex * 0.22 + 0.03,
            type: 'sine',
            gain: 0.022,
          });
        });
      });
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093].forEach((freq, index) => {
        tone(context, {
          freq,
          duration: 0.55,
          delay: 0.9 + index * 0.07,
          type: 'triangle',
          gain: 0.045 - index * 0.003,
        });
      });
      break;
    case 'freeSpins':
      tone(context, { freq: 146.83, duration: 0.9, type: 'sine', gain: 0.045 });
      [293.66, 349.23, 440, 587.33, 880].forEach((freq, index) => {
        tone(context, { freq, duration: 0.5, delay: index * 0.11, type: 'sawtooth', gain: 0.035 });
        tone(context, { freq, duration: 0.5, delay: index * 0.11, type: 'triangle', gain: 0.05 });
      });
      break;
    case 'retrigger':
      [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((freq, index) => {
        tone(context, { freq, duration: 0.38, delay: index * 0.065, type: 'triangle', gain: 0.06 });
        tone(context, { freq: freq * 2, duration: 0.3, delay: index * 0.065 + 0.02, type: 'sine', gain: 0.025 });
      });
      tone(context, { freq: 1760, duration: 0.5, delay: 0.42, type: 'sine', gain: 0.03 });
      break;
    case 'featureEnd':
      [783.99, 659.25, 523.25, 392, 329.63].forEach((freq, index) => {
        tone(context, { freq, duration: 0.42, delay: index * 0.11, type: 'triangle', gain: 0.05 });
        tone(context, { freq: freq / 2, duration: 0.45, delay: index * 0.11, type: 'sine', gain: 0.03 });
      });
      break;
    case 'noFunds':
      tone(context, { freq: 174, endFreq: 130, duration: 0.14, type: 'triangle', gain: 0.05 });
      tone(context, { freq: 130, endFreq: 98, duration: 0.22, delay: 0.14, type: 'triangle', gain: 0.05 });
      tone(context, { freq: 174, endFreq: 130, duration: 0.14, type: 'sawtooth', gain: 0.02 });
      break;
  }
}
