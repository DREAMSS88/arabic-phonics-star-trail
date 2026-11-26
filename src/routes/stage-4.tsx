import { createFileRoute } from "@tanstack/react-router";
import { speak } from "@/lib/audio";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";

export const Route = createFileRoute("/stage-4")({
  head: () => ({ meta: [
    { title: "المرحلة 4: الحروف المدمجة — Phonics Star Builder" },
    { name: "description", content: "تعلّم الحروف المدمجة مثل bl وst وfr في بداية الكلمات، ثم اختر المدمج الصحيح." },
    { property: "og:title", content: "Stage 4: Blends" },
    { property: "og:description", content: "Learn consonant blends like bl, st and fr with pictures." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 4: الحروف المدمجة" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الحرفين في بدايتها 👂" makeRound={makeRound} onCorrect={add} />} />,
});

const BLENDS = [
  { b: "bl", words: [{ w: "block", e: "🧱" }, { w: "blue", e: "🔵" }] },
  { b: "cl", words: [{ w: "clock", e: "🕐" }, { w: "cloud", e: "☁️" }] },
  { b: "fl", words: [{ w: "flag", e: "🚩" }, { w: "flower", e: "🌸" }] },
  { b: "fr", words: [{ w: "frog", e: "🐸" }, { w: "fries", e: "🍟" }] },
  { b: "gr", words: [{ w: "grapes", e: "🍇" }, { w: "green", e: "🟢" }] },
  { b: "tr", words: [{ w: "tree", e: "🌳" }, { w: "train", e: "🚆" }] },
  { b: "st", words: [{ w: "star", e: "⭐" }, { w: "stop", e: "🛑" }] },
  { b: "sn", words: [{ w: "snake", e: "🐍" }, { w: "snail", e: "🐌" }] },
  { b: "sp", words: [{ w: "spoon", e: "🥄" }, { w: "spider", e: "🕷️" }] },
];

const CONS = "bcdfghjklmnpqrstvwxyz".split("");
const VOWELS = ["a", "e", "i", "o", "u"];
const VSAY: Record<string, string> = { a: "ah", e: "eh", i: "ee", o: "oh", u: "oo" };
const CSAY: Record<string, string> = { c: "k", g: "g", q: "kw", x: "ks", w: "w", y: "y" };
const syl = (c: string, v: string) => `${CSAY[c] ?? c}${VSAY[v]}`;

function Syllables() {
  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <p className="mb-4 text-center text-xl">جدول دمج الحرف الساكن مع المتحرك — اضغط على المقطع لتسمعه 🔊</p>
      <div className="overflow-x-auto rounded-3xl bg-card p-3 shadow-pop" dir="ltr">
        <table className="w-full border-separate border-spacing-1 text-center font-display text-2xl font-extrabold">
          <thead><tr><th />{VOWELS.map((v) => <th key={v} className="rounded-xl bg-vowel/20 py-2 text-vowel">{v}</th>)}</tr></thead>
          <tbody>
            {CONS.map((c) => (
              <tr key={c}>
                <th className="rounded-xl bg-consonant/20 px-3 text-consonant">{c}</th>
                {VOWELS.map((v) => (
                  <td key={v}>
                    <button onClick={() => speak(syl(c, v))} className="w-full rounded-xl bg-muted py-2 transition hover:-translate-y-0.5 active:scale-95">
                      <span className="text-consonant">{c}</span><span className="text-vowel">{v}</span>
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Learn() {
  return (
    <>
      <p className="mb-6 text-center text-xl">حرفان ساكنان يُنطقان معاً بسرعة 🔗 — اضغط على الكلمة لتسمعها</p>
      <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3" dir="ltr">
        {BLENDS.map((g) => (
          <div key={g.b} className="flex items-center gap-3 rounded-3xl border-4 border-consonant bg-card p-4 shadow-pop">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-consonant font-display text-4xl font-extrabold text-primary-foreground">{g.b}</div>
            {g.words.map((x) => (
              <button key={x.w} onClick={() => speak(x.w)} className="flex-1 rounded-2xl bg-muted p-2 transition hover:-translate-y-1 active:scale-95">
                <div className="text-4xl">{x.e}</div>
                <div className="font-display text-xl font-extrabold"><span className="text-consonant">{g.b}</span>{x.w.slice(2)}</div>
              </button>
            ))}
          </div>
        ))}
      </div>
      <Syllables />
    </>
  );
}

function makeRound(): Round {
  const [t, ...rest] = shuffle(BLENDS);
  const word = shuffle(t!.words)[0]!;
  const options = shuffle([t!.b, ...rest.slice(0, 2).map((x) => x.b)]);
  return {
    say: word.w, answer: t!.b,
    prompt: <div className="mb-8 rounded-3xl bg-card p-6 shadow-pop" dir="ltr"><div className="text-7xl">{word.e}</div><div className="mt-2 font-display text-5xl font-extrabold tracking-widest">__{word.w.slice(2)}</div></div>,
    options: options.map((b) => ({ key: b, view: b })),
  };
}
