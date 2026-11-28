import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";
import { speak, speakSequence, stopSpeech } from "@/lib/audio";
import { GH_GROUPS, GH_NARRATION } from "@/lib/gh";

export const Route = createFileRoute("/stage-9")({
  head: () => ({ meta: [
    { title: "المرحلة 9: أسرار gh — Phonics Star Builder" },
    { name: "description", content: "استمع إلى شرح قاعدة gh بالعربية وأمثلتها بالإنجليزية: متى تصمت ومتى تنطق ف، مع اختبار النجوم." },
    { property: "og:title", content: "أسرار gh — المرحلة التاسعة من Phonics Star Builder" },
    { property: "og:description", content: "شرح صوتي لحالات gh الصامتة وصوت ف مع أمثلة مصورة واختبار تفاعلي." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 9: أسرار gh" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع: هل gh صامت أم ينطق ف؟ 👂" makeRound={makeRound} onCorrect={add} />} />,
});

function Highlight({ word }: { word: string }) {
  const index = word.indexOf("gh");
  return <>{word.slice(0, index)}<span className="text-vowel">gh</span>{word.slice(index + 2)}</>;
}

function Learn() {
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => stopSpeech(), []);
  const read = () => {
    setError("");
    const started = speakSequence(GH_NARRATION, () => setReading(false), () => {
      setReading(false); setError("تعذّر تشغيل القراءة. حاول مرة أخرى.");
    });
    setReading(started);
    if (!started) setError("القراءة تحتاج إلى صوت عربي على جهازك. فعّل صوتًا عربيًا في إعدادات النطق بالجهاز ثم أعد المحاولة.");
  };
  const stop = () => { stopSpeech(); setReading(false); };
  return (
    <div className="mx-auto max-w-6xl">
      <section className="mx-auto mb-8 max-w-3xl text-center">
        <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">🤫 متى يصمت <span dir="ltr">gh</span> ومتى ينطق ف؟</h2>
        <p className="mb-4 text-xl leading-relaxed">أحيانًا لا ننطق <b dir="ltr">gh</b>، وأحيانًا ينطق مثل صوت <b dir="ltr">f</b>. نتعلم نطق كل كلمة بالاستماع؛ مكان الحرفين وحده لا يكفي لمعرفة النطق.</p>
        <Button onClick={reading ? stop : read} className="h-auto whitespace-normal px-6 py-4 text-xl" aria-label={reading ? "إيقاف قراءة القاعدة" : "استمع إلى القاعدة"}>
          {reading ? <Square /> : <Volume2 />}{reading ? "إيقاف القراءة" : "استمع إلى القاعدة"}
        </Button>
        <p role="status" className="mt-3 text-lg text-destructive">{error}</p>
      </section>
      <div className="space-y-8">
        {GH_GROUPS.map((group) => (
          <section key={group.title} className="border-t-2 border-border pt-6">
            <h3 className="mb-2 text-2xl font-bold text-primary">{group.emoji} {group.title}</h3>
            <p className="mb-4 text-lg leading-relaxed">{group.explanation}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" dir="ltr">
              {group.words.map(({ word, emoji }) => <Button key={word} variant="secondary" aria-label={`استمع إلى كلمة ${word}`} onClick={() => { stop(); speak(word); }} className="h-auto min-w-0 flex-col gap-3 whitespace-normal px-3 py-5">
                <span className="text-5xl" aria-hidden="true">{emoji}</span>
                <span className="font-display text-2xl font-extrabold"><Highlight word={word} /></span><Volume2 />
              </Button>)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function makeRound(): Round {
  const examples = GH_GROUPS.flatMap((group) => group.words.map((example) => ({ ...example, answer: group.answer })));
  const example = shuffle(examples)[0];
  if (!example) throw new Error("Missing gh examples");
  return {
    say: example.word, answer: example.answer,
    prompt: <div className="mb-6" dir="ltr"><div className="text-7xl">{example.emoji}</div><p className="mt-3 font-display text-5xl font-extrabold"><Highlight word={example.word} /></p></div>,
    options: shuffle([{ key: "silent", view: <span className="text-xl" dir="rtl">🤫 صامت</span> }, { key: "f", view: <span className="text-xl" dir="rtl">🗣️ ينطق ف</span> }]),
  };
}