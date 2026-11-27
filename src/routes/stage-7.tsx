import { createFileRoute } from "@tanstack/react-router";
import { speak } from "@/lib/audio";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";

export const Route = createFileRoute("/stage-7")({
  head: () => ({ meta: [
    { title: "المرحلة 7: الحروف المتحركة الطويلة — Phonics Star Builder" },
    { name: "description", content: "تعلّم فرق الحروف المتحركة مثل ai وee وoa وigh مع الصور والأصوات." },
    { property: "og:title", content: "Stage 7: Long Vowels" },
    { property: "og:description", content: "Vowel teams like ai, ay, ee, ea, igh, oa, ow, ue and ew." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 7: الحروف المتحركة الطويلة" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الحروف الناقصة 👂" makeRound={makeRound} onCorrect={add} />} />,
});

const TEAMS = [
  { t: "ai", v: "A", ar: "إيه", sound: "ay", words: [{ w: "rain", e: "🌧️" }, { w: "train", e: "🚂" }, { w: "snail", e: "🐌" }] },
  { t: "ay", v: "A", ar: "إيه", sound: "ay", words: [{ w: "play", e: "🎮" }, { w: "day", e: "☀️" }, { w: "tray", e: "🍱" }] },
  { t: "ee", v: "E", ar: "إيي", sound: "ee", words: [{ w: "bee", e: "🐝" }, { w: "tree", e: "🌳" }, { w: "feet", e: "🦶" }] },
  { t: "ea", v: "E", ar: "إيي", sound: "ee", words: [{ w: "leaf", e: "🍃" }, { w: "tea", e: "🍵" }, { w: "sea", e: "🌊" }] },
  { t: "igh", v: "I", ar: "آي", sound: "eye", words: [{ w: "night", e: "🌙" }, { w: "light", e: "💡" }, { w: "high", e: "⛰️" }] },
  { t: "ie", v: "I", ar: "آي", sound: "eye", words: [{ w: "pie", e: "🥧" }, { w: "tie", e: "👔" }] },
  { t: "oa", v: "O", ar: "أوو", sound: "oh", words: [{ w: "boat", e: "⛵" }, { w: "coat", e: "🧥" }, { w: "soap", e: "🧼" }] },
  { t: "ow", v: "O", ar: "أوو", sound: "oh", words: [{ w: "snow", e: "❄️" }, { w: "yellow", e: "💛" }, { w: "bow", e: "🎀" }] },
  { t: "ue", v: "U", ar: "يوو", sound: "oo", words: [{ w: "blue", e: "🔵" }, { w: "glue", e: "🧴" }] },
  { t: "ew", v: "U", ar: "يوو", sound: "oo", words: [{ w: "new", e: "🆕" }, { w: "few", e: "🤏" }] },
];

function Highlight({ w, t }: { w: string; t: string }) {
  const i = w.indexOf(t);
  return <>{w.slice(0, i)}<span className="text-vowel">{t}</span>{w.slice(i + t.length)}</>;
}

function Learn() {
  return (
    <>
      <div className="mx-auto mb-8 max-w-3xl rounded-3xl border-4 border-primary bg-card p-6 text-center shadow-pop">
        <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">🌈 قاعدة الحرفين المتحركين</h2>
        <p className="text-xl leading-relaxed">عندما يمشي حرفان متحركان معاً، <b>الأول يتكلّم</b> ويُنطق باسمه الطويل، و<b>الثاني يبقى صامتاً</b> 🤫</p>
        <p className="mt-2 text-lg text-muted-foreground">مثال: في <b dir="ltr">rain</b> نسمع اسم a «إيه» ولا نسمع i. وتذكّر أن <b dir="ltr">igh</b> تُنطق «آي».</p>
      </div>
      <p className="mb-6 text-center text-xl">اضغط على الحروف لتسمع صوتها، وعلى الصورة لتسمع الكلمة</p>
      <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2" dir="ltr">
        {TEAMS.map((g) => (
          <div key={g.t} className="flex items-center gap-3 rounded-3xl border-4 border-vowel bg-card p-4 shadow-pop">
            <button onClick={() => speak(g.sound)} className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-vowel text-primary-foreground transition active:scale-95">
              <span className="font-display text-3xl font-extrabold">{g.t}</span>
              <span className="text-xs font-bold">{g.v} طويلة · {g.ar}</span>
            </button>
            {g.words.map((x) => (
              <button key={x.w} onClick={() => speak(x.w)} className="flex-1 rounded-2xl bg-muted p-2 transition hover:-translate-y-1 active:scale-95">
                <div className="text-4xl">{x.e}</div>
                <div className="font-display text-lg font-extrabold"><Highlight w={x.w} t={g.t} /></div>
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function makeRound(): Round {
  const [t, ...rest] = shuffle(TEAMS);
  const word = shuffle(t!.words)[0]!;
  const i = word.w.indexOf(t!.t);
  const gap = word.w.slice(0, i) + "_".repeat(t!.t.length) + word.w.slice(i + t!.t.length);
  // Exclude teams with the same sound (e.g. ai/ay) so the answer is unambiguous by ear.
  const others = rest.filter((x) => x.v !== t!.v).map((x) => x.t).slice(0, 2);
  return {
    say: word.w, answer: t!.t,
    prompt: <div className="mb-8 rounded-3xl bg-card p-6 shadow-pop" dir="ltr"><div className="text-7xl">{word.e}</div><div className="mt-2 font-display text-5xl font-extrabold tracking-widest">{gap}</div></div>,
    options: shuffle([t!.t, ...others]).map((d) => ({ key: d, view: d })),
  };
}
