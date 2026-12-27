export type SoundName =
  | 'click'
  | 'spin'
  | 'stop'
  | 'win'
  | 'bigWin'
  | 'scatter'
  | 'freeSpins'
  | 'curse';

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
    case 'stop':
      tone(context, { freq: 190, endFreq: 70, duration: 0.09, type: 'triangle', gain: 0.07 });
      break;
    case 'curse':
      tone(context, { freq: 196, endFreq: 392, duration: 0.4, type: 'sine', gain: 0.05 });
      tone(context, { freq: 294, endFreq: 587, duration: 0.4, type: 'triangle', gain: 0.028, delay: 0.06 });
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
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, index) => {
        tone(context, { freq, duration: 0.36, delay: index * 0.085, type: 'sawtooth', gain: 0.04 });
        tone(context, { freq: freq * 2, duration: 0.36, delay: index * 0.085 + 0.02, type: 'sine', gain: 0.035 });
      });
      break;
    case 'freeSpins':
      [293.66, 349.23, 440, 587.33, 880].forEach((freq, index) => {
        tone(context, { freq, duration: 0.5, delay: index * 0.11, type: 'sawtooth', gain: 0.035 });
        tone(context, { freq, duration: 0.5, delay: index * 0.11, type: 'triangle', gain: 0.05 });
      });
      break;
  }
}
