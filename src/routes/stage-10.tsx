import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";
import { speak } from "@/lib/audio";
import { PRONOUN_GROUPS, makePronounQuestion } from "@/lib/sight-words";

export const Route = createFileRoute("/stage-10")({
  head: () => ({ meta: [
    { title: "المرحلة 10: الكلمات البصرية — Phonics Star Builder" },
    { name: "description", content: "تعلّم ضمائر الفاعل والمفعول والملكية مع أمثلة مثل my book وher book، وجمل مترجمة ونطق واختبار النجوم." },
    { property: "og:title", content: "الكلمات البصرية — المرحلة 10" },
    { property: "og:description", content: "جميع ضمائر الفاعل والمفعول والملكية مع شرح عربي وجمل مسموعة ومترجمة." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 10: الكلمات البصرية" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الجملة واختر الكلمة الناقصة 👂" makeRound={makeRound} onCorrect={add} />} />,
});

function Learn() {
  return (
    <div className="mx-auto max-w-5xl">
      <section className="mx-auto mb-8 max-w-3xl text-center">
        <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">👀 الضمائر</h2>
        <p className="text-xl leading-relaxed">مَن يفعل؟ مَن يتلقى الفعل؟ ولمن هذا الكتاب؟</p>
      </section>
      <div className="space-y-10">
        {PRONOUN_GROUPS.map((group) => <section key={group.id} className="border-t-2 border-border pt-6">
          <h3 className="mb-3 text-2xl font-bold text-primary">{group.title}</h3>
          <p className="mb-5 text-lg leading-relaxed">{group.rule}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {group.words.map((p) => (
          <article key={p.word} className="min-w-0 rounded-lg border-2 border-primary bg-card p-5 text-center shadow-pop">
            <div className="text-6xl" aria-hidden="true">{p.emoji}</div>
            <Button onClick={() => speak(p.word)} aria-label={`استمع إلى كلمة ${p.word}`} className="mt-3 h-auto px-6 py-3 font-display text-4xl font-extrabold" dir="ltr"><Volume2 />{p.word}</Button>
            <p className="mt-3 text-2xl font-bold text-vowel">{p.arabic}</p>
            <Button variant="secondary" onClick={() => speak(p.sentence)} aria-label={`استمع إلى جملة ${p.sentence}`} className="mt-3 h-auto whitespace-normal px-4 py-2 text-xl" dir="ltr"><Volume2 />{p.sentence}</Button>
            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{p.translation}</p>
          </article>
        ))}
          </div>
        </section>)}
      </div>
    </div>
  );
}

function makeRound(): Round {
  const q = makePronounQuestion();
  return {
    say: q.sentence, answer: q.answer,
    prompt: <div className="mb-6"><p className="mb-3 text-lg text-muted-foreground">{q.group}</p><div className="text-6xl">{q.emoji}</div><p className="my-3 font-display text-3xl font-bold" dir="ltr">{q.gap}</p><p className="text-xl">{q.translation}</p></div>,
    options: shuffle([...q.options]).map((w) => ({ key: w, view: <span className="text-xl sm:text-4xl">{w}</span> })),
  };
}