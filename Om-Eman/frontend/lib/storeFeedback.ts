type TCue = "tap" | "fly" | "cart" | "payment" | "success" | "error";
const key = "oe-feedback-muted";
let audio: AudioContext | undefined;
let muted = false;
let lastError = -1000;

export function readMute() {
  try { muted = localStorage.getItem(key) === "1"; } catch { /* Private browsing */ }
  return muted;
}

export function setMute(value: boolean) {
  muted = value;
  try { localStorage.setItem(key, value ? "1" : "0"); } catch { /* Session only */ }
  if (muted && audio) {
    void audio.close().catch(() => undefined);
    audio = undefined;
  }
}

export function primeSound() {
  if (muted || typeof AudioContext === "undefined") return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => undefined);
  } catch { return; }
}

function note(ctx: AudioContext, hz: number, delay: number, duration: number, volume: number, end = hz) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(end, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + Math.min(duration / 3, 0.045));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export function feedback(cue: TCue) {
  if (muted || typeof window === "undefined" || document.hidden) return;
  try {
    if (cue === "error") {
      if (performance.now() - lastError < 600) return;
      lastError = performance.now();
      navigator.vibrate?.([35, 45, 35]);
    }
    const ctx = audio;
    if (!ctx || ctx.state === "closed") return;
    switch (cue) {
      case "tap": return note(ctx, 880, 0, 0.09, 0.025, 1046);
      case "fly": return note(ctx, 240, 0, 0.46, 0.07, 1030);
      case "error": return note(ctx, 330, 0, 0.2, 0.05, 220);
      case "payment": case "cart": case "success": {
        const melody = cue === "success" ? [523, 659, 784, 1046] : cue === "cart" ? [784, 1046] : [523, 659];
        melody.forEach((hz, i) => note(ctx, hz, i * 0.085, 0.32, 0.055));
      }
    }
  } catch { return; }
}
