type TCue = "tap" | "fly" | "cart" | "payment" | "success" | "error" | "quantity" | "remove"
  | "photo" | "package" | "coupon" | "open" | "close" | "checkout";
let audio: AudioContext | undefined;
let lastError = -1000;
let lastTap = -1000;
type TAudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export function primeSound() {
  if (typeof window === "undefined" || document.hidden) return;
  try {
    const AudioEngine = window.AudioContext ?? (window as TAudioWindow).webkitAudioContext;
    if (!AudioEngine) return;
    if (!audio || audio.state === "closed") audio = new AudioEngine({ latencyHint: "interactive" });
    if (audio.state !== "running") void audio.resume().catch(() => undefined);
    return audio;
  } catch { return; }
}

export function restoreSound() {
  if (audio && audio.state !== "running") primeSound();
}

function note(ctx: AudioContext, hz: number, delay: number, duration: number, volume: number, end = hz) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(hz, start);
  osc.frequency.exponentialRampToValueAtTime(end, start + duration);
  gain.gain.setValueAtTime(0, start);
  const peak = Math.min(volume * 2.3, 0.16);
  gain.gain.linearRampToValueAtTime(peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(peak * 0.35, start + duration * 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration);
}

export function feedback(cue: TCue) {
  if (typeof window === "undefined" || document.hidden) return;
  try {
    if (cue === "error") {
      if (performance.now() - lastError < 600) return;
      lastError = performance.now();
      navigator.vibrate?.([35, 45, 35]);
    }
    const ctx = primeSound();
    if (!ctx) return;
    switch (cue) {
      case "tap":
        if (performance.now() - lastTap < 75) return;
        lastTap = performance.now();
        note(ctx, 784, 0, 0.14, 0.044, 880);
        return note(ctx, 1318, 0.018, 0.12, 0.013);
      case "open": return note(ctx, 392, 0, 0.17, 0.04, 659);
      case "close": return note(ctx, 659, 0, 0.14, 0.035, 392);
      case "photo": return note(ctx, 280, 0, 0.18, 0.03, 560);
      case "package":
        note(ctx, 392, 0, 0.18, 0.028);
        return note(ctx, 587, 0.05, 0.22, 0.018);
      case "quantity": return note(ctx, 988, 0, 0.13, 0.035, 1175);
      case "remove":
        note(ctx, 440, 0, 0.2, 0.042);
        note(ctx, 349, 0.13, 0.22, 0.038);
        return note(ctx, 294, 0.28, 0.38, 0.035, 277);
      case "cart":
        note(ctx, 587, 0, 0.16, 0.045);
        note(ctx, 740, 0.075, 0.18, 0.045);
        return note(ctx, 880, 0.15, 0.27, 0.04, 988);
      case "checkout":
        note(ctx, 440, 0, 0.19, 0.04);
        return note(ctx, 659, 0.08, 0.24, 0.04);
      case "coupon":
        [659, 988, 1318].forEach((hz, i) => note(ctx, hz, i * 0.07, 0.27, 0.04));
        return;
      case "fly":
        note(ctx, 240, 0, 0.46, 0.055, 1030);
        return note(ctx, 330, 0.055, 0.4, 0.025, 1480);
      case "error": return note(ctx, 330, 0, 0.2, 0.05, 220);
      case "payment": case "success": {
        const melody = cue === "success" ? [523, 659, 784, 1046] : [523, 659];
        melody.forEach((hz, i) => note(ctx, hz, i * 0.085, 0.32, 0.055));
      }
    }
  } catch { return; }
}
