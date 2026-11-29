import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { speak } from "@/lib/audio";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";

export const Route = createFileRoute("/stage-6")({
  head: () => ({ meta: [
    { title: "المرحلة 6: حرف E السحري — Phonics Star Builder" },
    { name: "description", content: "تعلّم قاعدة E السحرية: كيف يتغيّر صوت الكلمة عندما نضيف e في آخرها." },
    { property: "og:title", content: "Stage 6: Magic E" },
    { property: "og:description", content: "See how a silent e changes cap to cape and kit to kite." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 6: حرف E السحري" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الكلمة الصحيحة 👂" makeRound={makeRound} onCorrect={add} />} />,
});

type Pair = { a: string; ae: string; e1: string; e2: string };
const GROUPS: { v: string; short: string; long: string; pairs: Pair[] }[] = [
  { v: "a", short: "أَ قصيرة", long: "يُنطق اسمه: إيه", pairs: [{ a: "cap", ae: "cape", e1: "🧢", e2: "🦸" }, { a: "can", ae: "cane", e1: "🥫", e2: "🦯" }, { a: "tap", ae: "tape", e1: "🚰", e2: "📼" }] },
  { v: "i", short: "إِ قصيرة", long: "يُنطق اسمه: آي", pairs: [{ a: "kit", ae: "kite", e1: "🧰", e2: "🪁" }, { a: "pin", ae: "pine", e1: "📌", e2: "🌲" }, { a: "bit", ae: "bite", e1: "🤏", e2: "😬" }] },
  { v: "o", short: "أُ قصيرة", long: "يُنطق اسمه: أوو", pairs: [{ a: "hop", ae: "hope", e1: "🐸", e2: "🙏" }, { a: "rob", ae: "robe", e1: "🦹", e2: "🥋" }, { a: "not", ae: "note", e1: "🚫", e2: "📝" }] },
  { v: "u", short: "أَ قصيرة", long: "يُنطق اسمه: يوو", pairs: [{ a: "cub", ae: "cube", e1: "🐻", e2: "🧊" }, { a: "tub", ae: "tube", e1: "🛁", e2: "🧪" }, { a: "cut", ae: "cute", e1: "✂️", e2: "🥰" }] },
];
const ALL = GROUPS.flatMap((g) => g.pairs.map((p) => ({ ...p, v: g.v })));

function Word({ w, v, magic }: { w: string; v: string; magic?: boolean }) {
  const i = w.indexOf(v);
  const base = magic ? w.slice(0, -1) : w;
  return <>{base.slice(0, i)}<span className="text-vowel">{v}</span>{base.slice(i + 1)}{magic && <span className="text-primary">e</span>}</>;
}

function Demo() {
  const [on, setOn] = useState(false);
  const w = on ? "kite" : "kit";
  return (
    <div className="mx-auto mb-10 max-w-3xl rounded-3xl border-4 border-primary bg-card p-6 text-center shadow-pop">
      <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">🪄 ما هي قاعدة E السحرية؟</h2>
      <p className="mb-2 text-xl leading-relaxed">عندما تأتي <b dir="ltr">e</b> في آخر الكلمة بعد حرف ساكن، فهي <b>لا تُنطق</b> (صامتة)،</p>
      <p className="mb-5 text-xl leading-relaxed">لكنها تلمس الحرف المتحرك الذي قبلها بعصاها السحرية، فيتحوّل من صوته القصير إلى <b>اسمه الطويل</b> ✨</p>
      <div className="mb-4 text-8xl">{on ? "🪁" : "🧰"}</div>
      <button onClick={() => speak(w)} dir="ltr" className="mb-4 font-display text-7xl font-extrabold tracking-wider transition active:scale-95">
        <Word w={w} v="i" magic={on} />
      </button>
      <p className="mb-5 text-xl font-bold">{on ? "بعد إضافة e: صار صوت i طويلاً «آي» ← kite (طائرة ورقية) 🔊" : "قبل إضافة e: صوت i قصير «إِ» ← kit (صندوق أدوات) 🔊"}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={() => speak(w)} className="rounded-full bg-muted px-6 py-3 text-xl font-bold shadow-pop active:scale-95">🔊 استمع</button>
        <button onClick={() => { const n = !on; setOn(n); speak(n ? "kite" : "kit"); }} className="rounded-full bg-primary px-6 py-3 text-xl font-bold text-primary-foreground shadow-pop active:scale-95">
          {on ? "↩️ أزل حرف e" : "🪄 أضف حرف e"}
        </button>
      </div>
    </div>
  );
}

function Learn() {
  return (
    <>
      <Demo />
      <p className="mb-6 text-center text-xl">قارن بين الكلمة قبل e وبعدها — اضغط على كل كلمة لتسمعها</p>
      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2" dir="ltr">
        {GROUPS.map((g) => (
          <div key={g.v} className="rounded-3xl border-4 border-vowel bg-card p-4 shadow-pop">
            <div className="mb-3 flex items-center justify-between" dir="rtl">
              <span className="font-display text-3xl font-extrabold text-vowel" dir="ltr">{g.v} → {g.v}_e</span>
              <span className="text-sm font-bold">{g.short} ← {g.long}</span>
            </div>
            {g.pairs.map((p) => (
              <div key={p.a} className="mb-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <button onClick={() => speak(p.a)} className="rounded-2xl bg-muted p-2 transition active:scale-95">
                  <div className="text-3xl">{p.e1}</div><div className="font-display text-2xl font-extrabold"><Word w={p.a} v={g.v} /></div>
                </button>
                <span className="text-2xl">🪄➜</span>
                <button onClick={() => speak(p.ae)} className="rounded-2xl bg-muted p-2 transition active:scale-95">
                  <div className="text-3xl">{p.e2}</div><div className="font-display text-2xl font-extrabold"><Word w={p.ae} v={g.v} magic /></div>
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function makeRound(): Round {
  const p = shuffle(ALL)[0]!;
  const useE = Math.random() < 0.5;
  const answer = useE ? p.ae : p.a;
  const other = shuffle(ALL.filter((x) => x.a !== p.a))[0]!;
  const extra = Math.random() < 0.5 ? other.a : other.ae;
  return {
    say: answer, answer,
    prompt: <div className="mb-8 text-8xl">{useE ? p.e2 : p.e1}</div>,
    options: shuffle([p.a, p.ae, extra]).map((w) => ({ key: w, view: <span className="text-4xl">{w}</span> })),
  };
}
