import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LETTERS } from "@/lib/phonics";
import { speak } from "@/lib/audio";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";

export const Route = createFileRoute("/stage-3")({
  head: () => ({ meta: [
    { title: "المرحلة 3: كلمات من ثلاثة أحرف — Phonics Star Builder" },
    { name: "description", content: "ادمج أصوات ثلاثة حروف لتقرأ كلمات CVC مثل cat وdog، ثم اختر الصورة الصحيحة." },
    { property: "og:title", content: "Stage 3: CVC Words" },
    { property: "og:description", content: "Blend three sounds into words and match them to pictures." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 3: كلمات من ثلاثة أحرف" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الصورة الصحيحة 👂" makeRound={makeRound} onCorrect={add} />} />,
});

const WORDS = [
  { w: "cat", e: "🐱" }, { w: "dog", e: "🐶" }, { w: "jet", e: "✈️" }, { w: "sun", e: "☀️" }, { w: "hat", e: "🎩" },
  { w: "bed", e: "🛏️" }, { w: "bus", e: "🚌" }, { w: "fox", e: "🦊" }, { w: "hen", e: "🐔" }, { w: "cup", e: "☕" },
  { w: "map", e: "🗺️" }, { w: "box", e: "📦" }, { w: "bug", e: "🐛" }, { w: "net", e: "🥅" }, { w: "pin", e: "📌" }, { w: "van", e: "🚐" },
];
const soundOf = (c: string) => LETTERS.find((x) => x.l === c)?.sound ?? c;
const isVowel = (c: string) => "aeiou".includes(c);

function Word({ w, e }: { w: string; e: string }) {
  const [lit, setLit] = useState(-1);
  const blend = () => {
    w.split("").forEach((c, i) => setTimeout(() => { setLit(i); speak(soundOf(c)); }, i * 900));
    setTimeout(() => { setLit(3); speak(w); }, w.length * 900);
    setTimeout(() => setLit(-1), w.length * 900 + 1200);
  };
  return (
    <div className="rounded-3xl border-4 border-primary bg-card p-4 text-center shadow-pop">
      <button onClick={() => speak(w)} className="text-6xl transition active:scale-95">{e}</button>
      <div className="my-3 flex justify-center gap-2">
        {w.split("").map((c, i) => (
          <button key={i} onClick={() => speak(soundOf(c))}
            className={`h-16 w-14 rounded-2xl font-display text-4xl font-extrabold transition ${isVowel(c) ? "text-vowel" : "text-consonant"} ${lit === i || lit === 3 ? "scale-110 bg-accent" : "bg-muted"}`}>{c}</button>
        ))}
      </div>
      <button onClick={blend} className="w-full rounded-full bg-primary py-2 text-lg font-bold text-primary-foreground transition active:scale-95">🔗 ادمج الأصوات</button>
    </div>
  );
}

function Learn() {
  return (
    <>
      <p className="mb-6 text-center text-xl">اضغط "ادمج الأصوات" لتسمع كل حرف ثم الكلمة كاملة 🔊</p>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" dir="ltr">
        {WORDS.map((x) => <Word key={x.w} {...x} />)}
      </div>
    </>
  );
}

function makeRound(): Round {
  const opts = shuffle(WORDS).slice(0, 3);
  const t = opts[0]!;
  return {
    say: t.w, answer: t.w, prompt: <div className="mb-6" />,
    options: shuffle(opts).map((o) => ({ key: o.w, view: <><div className="text-6xl">{o.e}</div><div className="mt-2 text-2xl">{o.w}</div></> })),
  };
}
