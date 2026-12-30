type TCue = "tap" | "fly" | "cart" | "payment" | "success" | "error" | "quantity" | "remove"
  | "photo" | "package" | "coupon" | "open" | "close" | "checkout";
let audio: AudioContext | undefined;
let lastError = -1000;

export function primeSound() {
  if (typeof AudioContext === "undefined") return;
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
  if (typeof window === "undefined" || document.hidden) return;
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
      case "open": return note(ctx, 392, 0, 0.17, 0.04, 659);
      case "close": return note(ctx, 659, 0, 0.14, 0.035, 392);
      case "photo": return note(ctx, 280, 0, 0.18, 0.03, 560);
      case "package": return note(ctx, 587, 0, 0.16, 0.045, 740);
      case "quantity": return note(ctx, 988, 0, 0.13, 0.035, 1175);
      case "remove": return note(ctx, 494, 0, 0.21, 0.04, 247);
      case "checkout":
        note(ctx, 440, 0, 0.19, 0.04);
        return note(ctx, 659, 0.08, 0.24, 0.04);
      case "coupon":
        [659, 988, 1318].forEach((hz, i) => note(ctx, hz, i * 0.07, 0.27, 0.04));
        return;
      case "fly": return note(ctx, 240, 0, 0.46, 0.07, 1030);
      case "error": return note(ctx, 330, 0, 0.2, 0.05, 220);
      case "payment": case "cart": case "success": {
        const melody = cue === "success" ? [523, 659, 784, 1046] : cue === "cart" ? [784, 1046] : [523, 659];
        melody.forEach((hz, i) => note(ctx, hz, i * 0.085, 0.32, 0.055));
      }
    }
  } catch { return; }
}
