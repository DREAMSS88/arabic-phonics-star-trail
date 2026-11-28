let voice: SpeechSynthesisVoice | null = null;
function pickVoice() {
  const vs = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const prefs = ["Google US English", "Microsoft Zira", "Samantha", "Ava", "Allison", "Natural", "Premium", "Enhanced", "Microsoft Aria", "Microsoft Jenny"];
  for (const p of prefs) { const f = vs.find((v) => v.name.includes(p)); if (f) return f; }
  return vs.find((v) => v.lang === "en-US") ?? vs[0] ?? null;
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

export type SpeechPart = { text: string; lang: "ar-SA" | "en-US" };
export function speakSequence(parts: readonly SpeechPart[], onDone: () => void, onError: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synthesis = window.speechSynthesis;
  const arabic = synthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("ar"));
  if (parts.some((part) => part.lang === "ar-SA") && !arabic) return false;
  stopSpeech();
  const run = speechRun;
  const play = (index: number) => {
    if (run !== speechRun) return;
    const part = parts[index];
    if (!part) { onDone(); return; }
    const utterance = new SpeechSynthesisUtterance(part.text);
    const selected = part.lang === "ar-SA" ? arabic : pickVoice();
    if (selected) utterance.voice = selected;
    utterance.lang = part.lang;
    utterance.rate = 0.8;
    utterance.pitch = 1.1;
    utterance.onend = () => play(index + 1);
    utterance.onerror = () => { if (run === speechRun) { stopSpeech(); onError(); } };
    synthesis.speak(utterance);
  };
  play(0);
  return true;
}

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const s = window.speechSynthesis; stopSpeech();
  if (!voice) voice = pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = "en-US"; u.rate = 0.8; u.pitch = 1.1;
  s.speak(u);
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
