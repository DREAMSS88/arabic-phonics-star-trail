import { createFileRoute } from "@tanstack/react-router";
import { speak } from "@/lib/audio";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";

export const Route = createFileRoute("/stage-5")({
  head: () => ({ meta: [
    { title: "المرحلة 5: الحرفان بصوت واحد — Phonics Star Builder" },
    { name: "description", content: "تعلّم الحرفين اللذين يُنطقان بصوت واحد مثل sh وch وth، ثم اختر الصحيح في الاختبار." },
    { property: "og:title", content: "Stage 5: Digraphs" },
    { property: "og:description", content: "Learn digraphs like sh, ch, th, wh and ck with pictures." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 5: الحرفان بصوت واحد" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الحرفين الناقصين 👂" makeRound={makeRound} onCorrect={add} />} />,
});

const DIGRAPHS = [
  { d: "sh", ar: "ش", sound: "shh", words: [{ w: "ship", e: "🚢" }, { w: "shell", e: "🐚" }, { w: "fish", e: "🐟" }] },
  { d: "ch", ar: "تش", sound: "ch", words: [{ w: "chick", e: "🐥" }, { w: "cheese", e: "🧀" }, { w: "chair", e: "🪑" }] },
  { d: "th", ar: "ث", sound: "thh", words: [{ w: "thumb", e: "👍" }, { w: "three", e: "3️⃣" }, { w: "bath", e: "🛁" }] },
  { d: "th", ar: "ذ", sound: "the", words: [{ w: "this", e: "👉" }, { w: "there", e: "📍" }, { w: "they", e: "👫" }] },
  { d: "wh", ar: "و", sound: "wuh", words: [{ w: "whale", e: "🐋" }, { w: "wheel", e: "🛞" }, { w: "white", e: "⚪" }] },
  { d: "wh", ar: "هـ", sound: "huh", words: [{ w: "who", e: "❓" }, { w: "whole", e: "🍕" }, { w: "whose", e: "🎒" }] },
  { d: "wr", ar: "ر", sound: "rrr", words: [{ w: "write", e: "✍️" }, { w: "wrap", e: "🎁" }, { w: "wrench", e: "🔧" }] },
  { d: "ph", ar: "ف", sound: "fff", words: [{ w: "phone", e: "📱" }, { w: "photo", e: "📷" }, { w: "dolphin", e: "🐬" }] },
  { d: "ck", ar: "ك", sound: "kuh", words: [{ w: "duck", e: "🦆" }, { w: "sock", e: "🧦" }, { w: "clock", e: "🕐" }] },
];

function Highlight({ w, d }: { w: string; d: string }) {
  const i = w.indexOf(d);
  return <>{w.slice(0, i)}<span className="text-vowel">{d}</span>{w.slice(i + 2)}</>;
}

function Learn() {
  return (
    <>
      <p className="mb-6 text-center text-xl">حرفان معاً يصنعان صوتاً واحداً جديداً 👯 — اضغط على الحرفين لتسمع الصوت، وعلى الصورة لتسمع الكلمة</p>
      <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2" dir="ltr">
        {DIGRAPHS.map((g) => (
          <div key={g.d + g.ar} className="flex items-center gap-3 rounded-3xl border-4 border-vowel bg-card p-4 shadow-pop">
            <button onClick={() => speak(g.sound)} className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-vowel text-primary-foreground transition active:scale-95">
              <span className="font-display text-4xl font-extrabold">{g.d}</span>
              <span className="text-sm font-bold">{g.ar}</span>
            </button>
            {g.words.map((x) => (
              <button key={x.w} onClick={() => speak(x.w)} className="flex-1 rounded-2xl bg-muted p-2 transition hover:-translate-y-1 active:scale-95">
                <div className="text-4xl">{x.e}</div>
                <div className="font-display text-lg font-extrabold"><Highlight w={x.w} d={g.d} /></div>
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function makeRound(): Round {
  const [t, ...rest] = shuffle(DIGRAPHS);
  const word = shuffle(t!.words)[0]!;
  const i = word.w.indexOf(t!.d);
  const gap = word.w.slice(0, i) + "__" + word.w.slice(i + 2);
  return {
    say: word.w, answer: t!.d,
    prompt: <div className="mb-8 rounded-3xl bg-card p-6 shadow-pop" dir="ltr"><div className="text-7xl">{word.e}</div><div className="mt-2 font-display text-5xl font-extrabold tracking-widest">{gap}</div></div>,
    options: shuffle([t!.d, ...[...new Set(rest.map((x) => x.d).filter((d) => d !== t!.d))].slice(0, 2)]).map((d) => ({ key: d, view: d })),
  };
}
