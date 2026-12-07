import { phonicsBreakdown } from "./word-phonics";

let voice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  const vs = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const prefs = ["Google US English", "Microsoft Zira", "Samantha", "Ava", "Allison", "Natural", "Premium", "Enhanced", "Microsoft Aria", "Microsoft Jenny"];
  for (const p of prefs) { const f = vs.find((v) => v.name.includes(p)); if (f) return f; }
  return vs.find((v) => v.lang === "en-US") ?? vs[0] ?? null;
}
function makeUtterance(text: string, rate = 0.8, pitch = 1.1) {
  if (!voice) voice = pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = "en-US"; u.rate = rate; u.pitch = pitch;
  return u;
}
export function initVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voice = pickVoice();
  window.speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
}
let speechRun = 0;
export function stopSpeech() {
  speechRun++;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const s = window.speechSynthesis; stopSpeech();
  s.speak(makeUtterance(text));
}

/** Speak with word boundaries, plus timers so highlighting still advances on devices without boundary events. */
export function speakKaraoke(text: string, options: { onWord: (charIndex: number) => void; onEnd: () => void; rate?: number }) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { options.onEnd(); return; }
  const s = window.speechSynthesis; stopSpeech();
  const run = speechRun;
  const rate = options.rate ?? 0.72;
  const u = makeUtterance(text, rate);
  const words = [...text.matchAll(/\S+/g)];
  let wordTimers: ReturnType<typeof setTimeout>[] = [];
  let timers: ReturnType<typeof setTimeout>[] = [];
  let started = false;
  let boundaries = false;
  let finished = false;
  const finish = () => {
    if (finished || run !== speechRun) return;
    finished = true;
    wordTimers.forEach(clearTimeout); timers.forEach(clearTimeout);
    options.onEnd();
  };
  const startFallback = () => {
    if (started || run !== speechRun) return;
    started = true;
    const duration = 360 / rate + 90;
    wordTimers = words.map((match, index) => setTimeout(() => {
      if (!boundaries && run === speechRun) options.onWord(match.index ?? 0);
    }, index * duration));
    timers.push(setTimeout(finish, words.length * duration + 700));
  };
  u.onstart = startFallback;
  u.onboundary = (event) => {
    if (run !== speechRun || typeof event.charIndex !== "number") return;
    if (!boundaries) { boundaries = true; wordTimers.forEach(clearTimeout); }
    options.onWord(event.charIndex);
  };
  u.onend = finish;
  u.onerror = finish;
  s.speak(u);
  timers.push(setTimeout(startFallback, 350));
}

/** Say the whole word slowly, then its phonics chunks, then blend it once more. */
export function speakPhonics(input: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const word = input.replace(/[^a-zA-Z]/g, "");
  if (!word) return;
  const s = window.speechSynthesis; stopSpeech();
  const parts = phonicsBreakdown(word);
  [word, ...parts.map((part) => part.sound), word].forEach((text, index, sequence) => {
    s.speak(makeUtterance(text, index === 0 || index === sequence.length - 1 ? 0.55 : 0.65));
  });
}
let ctx: AudioContext | null = null;
function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.2) {
  ctx ??= new AudioContext();
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
export function playSuccess() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, "triangle")); }
export function playTryAgain() { tone(392, 0, 0.18, "sine", 0.12); tone(330, 0.15, 0.25, "sine", 0.12); }
export function playPop() { tone(880, 0, 0.08, "square", 0.05); }
export function playSnap() { tone(220, 0, 0.06, "square", 0.05); tone(880, 0.045, 0.12, "triangle", 0.13); }
