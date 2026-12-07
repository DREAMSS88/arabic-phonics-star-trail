import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import confetti from "canvas-confetti";
import { initVoices, speak, playSuccess, playTryAgain, playPop } from "@/lib/audio";
import { useStars, useRecordWrong } from "@/lib/stars";
import { StarCounter } from "@/components/StarCounter";

export function StageShell({ title, learn, quiz }: { title: string; learn: ReactNode | ((onStoryReward: () => void) => ReactNode); quiz: (onCorrect: () => void) => ReactNode }) {
  const [mode, setMode] = useState<"learn" | "quiz">("learn");
  const { stars, add, addStoryReward } = useStars();
  useEffect(() => { initVoices(); }, []);
  return (
    <main dir="rtl" className="min-h-screen bg-sky px-4 pb-16">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 py-6">
        <Link to="/" className="rounded-full bg-card px-5 py-3 text-lg font-bold shadow-pop">→ المراحل</Link>
        <h1 className="font-display text-2xl font-extrabold text-primary md:text-4xl">{title}</h1>
        <StarCounter stars={stars} />
      </header>
      <div className="mx-auto mb-8 flex max-w-md gap-3 rounded-full bg-card p-2 shadow-pop">
        {(["learn", "quiz"] as const).map((m) => (
          <button key={m} onClick={() => { playPop(); setMode(m); }}
            className={`flex-1 rounded-full py-3 text-xl font-bold transition ${mode === m ? "bg-primary text-primary-foreground" : ""}`}>
            {m === "learn" ? "📚 تعلّم" : "🎯 اختبار"}
          </button>
        ))}
      </div>
      {mode === "learn" ? (typeof learn === "function" ? learn(addStoryReward) : learn) : quiz(add)}
    </main>
  );
}

export type Round = { say: string; prompt: ReactNode; answer: string; options: { key: string; view: ReactNode }[] };

export function ChoiceQuiz({ instruction, makeRound, onCorrect }: { instruction: string; makeRound: () => Round; onCorrect: () => void }) {
  const [r, setR] = useState<Round | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const recordWrong = useRecordWrong();
  const [shake, setShake] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  useEffect(() => { setR(makeRound()); }, [makeRound]);
  if (!r) return null;
  const next = () => { setWrong([]); setWon(false); const n = makeRound(); setR(n); setTimeout(() => speak(n.say), 300); };
  const choose = (k: string) => {
    if (won || wrong.includes(k)) return;
    if (k === r.answer) {
      setWon(true); playSuccess(); onCorrect();
      confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 } });
      setTimeout(next, 2000);
    } else { setWrong((w) => [...w, k]); setShake(k); playTryAgain(); recordWrong(); setTimeout(() => setShake(null), 500); }
  };
  return (
    <section className="mx-auto max-w-3xl text-center">
      <p className="mb-4 text-2xl font-bold">{instruction}</p>
      <button onClick={() => speak(r.say)} className="mb-6 rounded-full bg-primary px-10 py-5 text-3xl font-bold text-primary-foreground shadow-pop transition active:scale-95">🔊 استمع</button>
      {r.prompt}
      <div className={`grid gap-4 ${r.options.length === 2 ? "grid-cols-2" : "grid-cols-3"}`} dir="ltr">
        {r.options.map((o) => {
          const ok = won && o.key === r.answer, bad = wrong.includes(o.key);
          return (
            <button key={o.key} onClick={() => choose(o.key)}
              className={`rounded-3xl border-4 p-6 font-display text-5xl font-extrabold shadow-pop transition-colors ${ok ? "border-success bg-success/20" : bad ? "border-destructive bg-destructive/15" : "border-border bg-card hover:-translate-y-1"} ${shake === o.key ? "animate-shake" : ""}`}>
              {o.view}
            </button>
          );
        })}
      </div>
      {won && <div className="fixed inset-x-0 top-1/3 z-50 mx-auto w-fit rounded-3xl bg-card px-10 py-6 text-4xl font-extrabold text-success shadow-pop" style={{ animation: "pop-in .4s both" }}>أحسنت يا بطل! 🌟</div>}
      {wrong.length > 0 && !won && <p className="mt-6 text-xl text-muted-foreground">حاول مرة أخرى، أنت قادر! 💪</p>}
    </section>
  );
}

export const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
