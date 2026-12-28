// The music file carries one extra second of the loop on each side, so the
// loop points below stay seamless whatever padding the browser's decoder adds.
const FILE = 'assets/loop.mp3';
const LENGTH = 5812364 / 48000;
const START = 0.5;
const VOLUME = 0.16;

let context, gain, loading, wanted = false;
const listeners = [];

async function load() {
  const response = await fetch(FILE);
  if (!response.ok) throw new Error('music ' + response.status);
  const source = context.createBufferSource();
  source.buffer = await context.decodeAudioData(await response.arrayBuffer());
  source.loop = true;
  source.loopStart = START;
  source.loopEnd = START + LENGTH;
  source.connect(gain);
  source.start(0, START + 0.5);
}

function fade(to, seconds) {
  const now = context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(to, now + seconds);
}

export const isOn = () => wanted;
export const onChange = fn => listeners.push(fn);

// Call from a tap: browsers refuse sound before one.
export async function setMusic(on) {
  wanted = on;
  listeners.forEach(fn => fn(on));
  if (!on) {
    if (context) fade(0, 0.4);
    return;
  }
  try {
    if (!context) {
      context = new (window.AudioContext || window.webkitAudioContext)();
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
    }
    context.resume();
    loading ??= load();
    await loading;
    if (wanted) fade(VOLUME, 2.5);
  } catch (error) {
    console.error(error);
    loading = undefined;
    wanted = false;
    listeners.forEach(fn => fn(false));
  }
}

document.addEventListener('visibilitychange', () => {
  if (!context) return;
  if (document.hidden) context.suspend();
  else if (wanted) context.resume();
});
