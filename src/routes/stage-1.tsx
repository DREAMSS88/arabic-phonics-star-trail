import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { LETTERS, type Letter } from "@/lib/phonics";
import { initVoices, speak, playSuccess, playTryAgain, playPop } from "@/lib/audio";
import { useStars, useRecordWrong } from "@/lib/stars";
import { StarCounter } from "@/components/StarCounter";

export const Route = createFileRoute("/stage-1")({
  head: () => ({ meta: [
    { title: "المرحلة 1: الحروف وأصواتها — Phonics Star Builder" },
    { name: "description", content: "استمع لأصوات الحروف من A إلى Z والعب اختبار الأصوات لتجمع النجوم." },
    { property: "og:title", content: "Stage 1: Letters & Sounds" },
    { property: "og:description", content: "Tap letters to hear pure phonics sounds, then play the sound quiz." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Stage1,
});

function Stage1() {
  const [mode, setMode] = useState<"learn" | "quiz">("learn");
  const { stars, add } = useStars();
  useEffect(() => { initVoices(); }, []);
  return (
    <main dir="rtl" className="min-h-screen bg-sky px-4 pb-16">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 py-6">
        <Link to="/" className="rounded-full bg-card px-5 py-3 text-lg font-bold shadow-pop">→ المراحل</Link>
        <h1 className="font-display text-2xl font-extrabold text-primary md:text-4xl">المرحلة 1: الحروف وأصواتها</h1>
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
      {mode === "learn" ? <LearnGrid /> : <Quiz onCorrect={add} />}
    </main>
  );
}

function LearnGrid() {
  return (
    <>
      <p className="mb-6 text-center text-xl">اضغط على الحرف لتسمع صوته 🔊 — <span className="text-vowel font-bold">الوردي = حروف متحركة</span>، <span className="text-consonant font-bold">الأزرق = حروف ساكنة</span></p>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6" dir="ltr">
        {LETTERS.map((x) => (
          <div key={x.l} className={`rounded-3xl border-4 bg-card p-4 shadow-pop ${x.vowel ? "border-vowel" : "border-consonant"}`}>
            <button onClick={() => speak(`${x.sound}. ${x.word}`)} className="group w-full transition-transform active:scale-95">
              <div className={`font-display text-5xl font-extrabold ${x.vowel ? "text-vowel" : "text-consonant"}`}>{x.l.toUpperCase()}{x.l}</div>
              <div className="my-2 text-5xl transition-transform group-hover:scale-125">{x.emoji}</div>
              <div className="text-lg font-semibold text-muted-foreground">{x.alt ? `${x.alt.mainLabel} · ` : ""}{x.word}</div>
            </button>
            {x.alt && (
              <button onClick={() => speak(`${x.alt!.sound}. ${x.alt!.word}`)} className="mt-2 w-full rounded-2xl bg-muted py-2 transition active:scale-95">
                <span className="text-3xl">{x.alt.emoji}</span>
                <div className="text-lg font-semibold text-muted-foreground">{x.alt.label} · {x.alt.word}</div>
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

const soundsOf = (x: Letter) => [x.sound, ...(x.alt ? [x.alt.sound] : [])];
function pickRound(): { target: Letter; options: Letter[] } {
  const shuffled = [...LETTERS].sort(() => Math.random() - 0.5);
  const target = shuffled[0]!;
  const used = new Set(soundsOf(target));
  const options = [target];
  for (const x of shuffled.slice(1)) {
    if (options.length === 3) break;
    if (soundsOf(x).some((s) => used.has(s))) continue; // e.g. never C with K, or S with soft C
    soundsOf(x).forEach((s) => used.add(s));
    options.push(x);
  }
  return { target, options: options.sort(() => Math.random() - 0.5) };
}

function Quiz({ onCorrect }: { onCorrect: () => void }) {
  const [round, setRound] = useState<ReturnType<typeof pickRound> | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const recordWrong = useRecordWrong();
  const [shake, setShake] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  useEffect(() => { setRound(pickRound()); }, []);
  if (!round) return null;
  const next = () => { setWrong([]); setWon(false); const r = pickRound(); setRound(r); setTimeout(() => speak(r.target.sound), 300); };
  const choose = (x: Letter) => {
    if (won || wrong.includes(x.l)) return;
    if (x.l === round.target.l) {
      setWon(true); playSuccess(); onCorrect();
      confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 } });
      setTimeout(next, 2000);
    } else {
      setWrong((w) => [...w, x.l]); setShake(x.l); playTryAgain(); recordWrong();
      setTimeout(() => setShake(null), 500);
    }
  };
  return (
    <section className="mx-auto max-w-3xl text-center">
      <p className="mb-4 text-2xl font-bold">استمع إلى الصوت واختر الحرف الصحيح 👂</p>
      <button onClick={() => speak(round.target.sound)} className="mb-8 rounded-full bg-primary px-10 py-5 text-3xl font-bold text-primary-foreground shadow-pop transition active:scale-95 animate-bounce">🔊 استمع</button>
      <div className="grid grid-cols-3 gap-4" dir="ltr">
        {round.options.map((x) => {
          const isRight = won && x.l === round.target.l, isWrong = wrong.includes(x.l);
          return (
            <button key={x.l} onClick={() => choose(x)}
              className={`rounded-3xl border-4 p-6 shadow-pop transition-colors ${isRight ? "border-success bg-success/20" : isWrong ? "border-destructive bg-destructive/15" : "border-border bg-card hover:-translate-y-1"} ${shake === x.l ? "animate-shake" : ""}`}>
              <div className="font-display text-6xl font-extrabold md:text-7xl">{x.l.toUpperCase()}{x.l}</div>
              <div className="mt-2 text-4xl">{x.emoji}</div>
            </button>
          );
        })}
      </div>
      {won && <div className="fixed inset-x-0 top-1/3 z-50 mx-auto w-fit rounded-3xl bg-card px-10 py-6 text-4xl font-extrabold text-success shadow-pop" style={{ animation: "pop-in .4s both" }}>أحسنت يا بطل! 🌟</div>}
      {wrong.length > 0 && !won && <p className="mt-6 text-xl text-muted-foreground">حاول مرة أخرى، أنت قادر! 💪</p>}
    </section>
  );
}
