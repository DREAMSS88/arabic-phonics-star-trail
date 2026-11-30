import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";
import { speak } from "@/lib/audio";
import { PRONOUNS, makePronounQuestion } from "@/lib/sight-words";

export const Route = createFileRoute("/stage-10")({
  head: () => ({ meta: [
    { title: "المرحلة 10: الكلمات البصرية — Phonics Star Builder" },
    { name: "description", content: "تعلّم الضمائر I وwe وthey بمعانيها: أنا، نحن، هم، مع النطق واختبار النجوم." },
    { property: "og:title", content: "الكلمات البصرية — المرحلة 10" },
    { property: "og:description", content: "الضمائر أنا ونحن وهم بالإنجليزية مع النطق والاختبار." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 10: الكلمات البصرية" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع واختر الضمير الصحيح 👂" makeRound={makeRound} onCorrect={add} />} />,
});

function Learn() {
  return (
    <div className="mx-auto max-w-5xl">
      <section className="mx-auto mb-8 max-w-3xl text-center">
        <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">👀 الضمائر</h2>
        <p className="text-xl leading-relaxed">أنا: أتحدث عن نفسي. نحن: أتحدث عن نفسي ومعي آخرون. هم: أتحدث عن مجموعة أخرى.</p>
      </section>
      <div className="grid gap-5 sm:grid-cols-3">
        {PRONOUNS.map((p) => (
          <section key={p.word} className="min-w-0 rounded-3xl border-4 border-primary bg-card p-5 text-center shadow-pop">
            <div className="text-6xl" aria-hidden="true">{p.emoji}</div>
            <Button onClick={() => speak(p.word)} aria-label={`استمع إلى كلمة ${p.word}`} className="mt-3 h-auto px-6 py-3 font-display text-4xl font-extrabold" dir="ltr"><Volume2 />{p.word}</Button>
            <p className="mt-3 text-3xl font-bold text-vowel">{p.arabic}</p>
            <Button variant="secondary" onClick={() => speak(p.sentence)} aria-label={`استمع إلى جملة ${p.sentence}`} className="mt-3 h-auto whitespace-normal px-4 py-2 text-xl" dir="ltr"><Volume2 />{p.sentence}</Button>
          </section>
        ))}
      </div>
    </div>
  );
}

function makeRound(): Round {
  const q = makePronounQuestion();
  return {
    say: q.word, answer: q.answer,
    prompt: <div className="mb-6"><div className="text-7xl">{q.emoji}</div><p className="mt-2 text-3xl font-bold">{q.arabic}</p></div>,
    options: shuffle([...q.options]).map((w) => ({ key: w, view: <span className="text-2xl sm:text-4xl">{w}</span> })),
  };
}