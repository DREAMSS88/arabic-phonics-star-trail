import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { initVoices, speak, playSuccess, playTryAgain, playPop } from "@/lib/audio";
import { useStars, useRecordWrong } from "@/lib/stars";
import { StarCounter } from "@/components/StarCounter";

export const Route = createFileRoute("/stage-2")({
  head: () => ({ meta: [
    { title: "المرحلة 2: الحروف المتحركة القصيرة — Phonics Star Builder" },
    { name: "description", content: "تعلّم أصوات a e i o u القصيرة مع كلمات وصور، ثم أكمل الحرف الناقص لتجمع النجوم." },
    { property: "og:title", content: "Stage 2: Short Vowels" },
    { property: "og:description", content: "Hear short vowel sounds in words and find the missing vowel." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Stage2,
});

type W = { w: string; e: string };
const VOWELS: { v: string; sound: string; words: W[] }[] = [
  { v: "a", sound: "aah", words: [{ w: "cat", e: "🐱" }, { w: "hat", e: "🎩" }, { w: "bag", e: "👜" }, { w: "map", e: "🗺️" }] },
  { v: "e", sound: "eh", words: [{ w: "bed", e: "🛏️" }, { w: "hen", e: "🐔" }, { w: "pen", e: "🖊️" }, { w: "net", e: "🥅" }] },
  { v: "i", sound: "ee", words: [{ w: "zip", e: "🤐" }, { w: "pin", e: "📌" }, { w: "lip", e: "👄" }, { w: "six", e: "6️⃣" }] },
  { v: "o", sound: "ah", words: [{ w: "dog", e: "🐶" }, { w: "box", e: "📦" }, { w: "pot", e: "🍲" }, { w: "fox", e: "🦊" }] },
  { v: "u", sound: "uh", words: [{ w: "sun", e: "☀️" }, { w: "bus", e: "🚌" }, { w: "cup", e: "☕" }, { w: "bug", e: "🐛" }] },
];

function Stage2() {
  const [mode, setMode] = useState<"learn" | "quiz">("learn");
  const { stars, add } = useStars();
  useEffect(() => { initVoices(); }, []);
  return (
    <main dir="rtl" className="min-h-screen bg-sky px-4 pb-16">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 py-6">
        <Link to="/" className="rounded-full bg-card px-5 py-3 text-lg font-bold shadow-pop">→ المراحل</Link>
        <h1 className="font-display text-2xl font-extrabold text-primary md:text-4xl">المرحلة 2: الحروف المتحركة القصيرة</h1>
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
      {mode === "learn" ? <Learn /> : <Quiz onCorrect={add} />}
    </main>
  );
}

function Colored({ w, v }: { w: string; v: string }) {
  return <>{w.split("").map((c, i) => <span key={i} className={c === v ? "text-vowel" : "text-consonant"}>{c}</span>)}</>;
}

function Learn() {
  return (
    <>
      <p className="mb-6 text-center text-xl">اضغط على الحرف لتسمع صوته القصير، ثم اضغط على الكلمات لتسمعها 🔊</p>
      <div className="mx-auto grid max-w-6xl gap-5" dir="ltr">
        {VOWELS.map((g) => (
          <div key={g.v} className="flex flex-wrap items-center gap-4 rounded-3xl border-4 border-vowel bg-card p-4 shadow-pop">
            <button onClick={() => speak(g.sound)} className="h-24 w-24 rounded-2xl bg-vowel font-display text-6xl font-extrabold text-primary-foreground transition active:scale-95">{g.v}</button>
            {g.words.map((x) => (
              <button key={x.w} onClick={() => speak(x.w)} className="flex-1 rounded-2xl bg-muted px-4 py-3 transition hover:-translate-y-1 active:scale-95">
                <div className="text-4xl">{x.e}</div>
                <div className="font-display text-3xl font-extrabold"><Colored w={x.w} v={g.v} /></div>
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

const ALL = VOWELS.flatMap((g) => g.words.map((x) => ({ ...x, v: g.v })));
function pick() {
  const t = ALL[Math.floor(Math.random() * ALL.length)]!;
  const others = VOWELS.map((g) => g.v).filter((v) => v !== t.v).sort(() => Math.random() - 0.5).slice(0, 2);
  return { t, options: [t.v, ...others].sort(() => Math.random() - 0.5) };
}

function Quiz({ onCorrect }: { onCorrect: () => void }) {
  const [r, setR] = useState<ReturnType<typeof pick> | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const recordWrong = useRecordWrong();
  const [shake, setShake] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  useEffect(() => { setR(pick()); }, []);
  if (!r) return null;
  const next = () => { setWrong([]); setWon(false); const n = pick(); setR(n); setTimeout(() => speak(n.t.w), 300); };
  const choose = (v: string) => {
    if (won || wrong.includes(v)) return;
    if (v === r.t.v) {
      setWon(true); playSuccess(); onCorrect();
      confetti({ particleCount: 160, spread: 100, origin: { y: 0.6 } });
      setTimeout(next, 2000);
    } else {
      setWrong((w) => [...w, v]); setShake(v); playTryAgain(); recordWrong(); setTimeout(() => setShake(null), 500);
    }
  };
  const shown = r.t.w.replace(r.t.v, won ? r.t.v : "_");
  return (
    <section className="mx-auto max-w-3xl text-center">
      <p className="mb-4 text-2xl font-bold">استمع إلى الكلمة واختر الحرف المتحرك الناقص 👂</p>
      <button onClick={() => speak(r.t.w)} className="mb-6 rounded-full bg-primary px-10 py-5 text-3xl font-bold text-primary-foreground shadow-pop transition active:scale-95">🔊 استمع</button>
      <div className="mb-8 rounded-3xl bg-card p-6 shadow-pop" dir="ltr">
        <div className="text-7xl">{r.t.e}</div>
        <div className="mt-2 font-display text-6xl font-extrabold tracking-widest">{shown}</div>
      </div>
      <div className="grid grid-cols-3 gap-4" dir="ltr">
        {r.options.map((v) => {
          const ok = won && v === r.t.v, bad = wrong.includes(v);
          return (
            <button key={v} onClick={() => choose(v)}
              className={`rounded-3xl border-4 p-6 font-display text-6xl font-extrabold shadow-pop transition-colors ${ok ? "border-success bg-success/20" : bad ? "border-destructive bg-destructive/15" : "border-border bg-card hover:-translate-y-1"} ${shake === v ? "animate-shake" : ""}`}>
              {v}
            </button>
          );
        })}
      </div>
      {won && <div className="fixed inset-x-0 top-1/3 z-50 mx-auto w-fit rounded-3xl bg-card px-10 py-6 text-4xl font-extrabold text-success shadow-pop" style={{ animation: "pop-in .4s both" }}>أحسنت يا بطل! 🌟</div>}
      {wrong.length > 0 && !won && <p className="mt-6 text-xl text-muted-foreground">حاول مرة أخرى، أنت قادر! 💪</p>}
    </section>
  );
}
