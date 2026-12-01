import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoiceQuiz, StageShell, shuffle, type Round } from "@/components/StageShell";
import { speak } from "@/lib/audio";
import { ALL_QUESTIONS, STORIES, pickQuestion } from "@/lib/stories";

export const Route = createFileRoute("/stage-12")({
  head: () => ({ meta: [
    { title: "المرحلة 12: وقت القصة — Phonics Star Builder" },
    { name: "description", content: "قصص قصيرة مسموعة ومترجمة مع أسئلة فهم ونجوم." },
    { property: "og:title", content: "وقت القصة — Phonics Star Builder" },
    { property: "og:description", content: "قصص قصيرة مسموعة مع أسئلة فهم للأطفال." },
  ] }),
  component: () => <StageShell title="المرحلة 12: وقت القصة" learn={<Learn />} quiz={(add) => <Quiz onCorrect={add} />} />,
});

function Learn() {
  return <div className="mx-auto max-w-4xl space-y-8">
    <p className="text-center text-xl">اضغط على كل جملة لتسمعها، أو اضغط «اقرأ القصة» لسماعها كاملة 📖</p>
    {STORIES.map((s) => <article key={s.id} className="rounded-lg border-2 border-border bg-card p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-primary"><span className="text-4xl">{s.emoji}</span> <span dir="ltr">{s.title}</span> — {s.titleArabic}</h2>
        <Button onClick={() => speak(s.lines.map((l) => l.en).join(" "))} className="h-auto px-4 py-3 text-lg"><Volume2 />اقرأ القصة</Button>
      </div>
      <ul className="space-y-3">{s.lines.map((l) => <li key={l.en}>
        <Button variant="secondary" onClick={() => speak(l.en)} className="h-auto whitespace-normal px-4 py-3 text-xl" dir="ltr"><Volume2 />{l.en}</Button>
        <p className="mt-1 text-lg text-muted-foreground">{l.ar}</p>
      </li>)}</ul>
    </article>)}
  </div>;
}

function Quiz({ onCorrect }: { onCorrect: () => void }) {
  const last = useRef(-1);
  const makeRound = useCallback((): Round => {
    const i = pickQuestion(last.current); last.current = i;
    const q = ALL_QUESTIONS[i]!;
    return { say: q.q, answer: q.answer,
      prompt: <div className="mb-6"><div className="text-6xl">{q.story.emoji}</div><p className="text-2xl font-bold" dir="ltr">{q.q}</p><p className="text-xl text-muted-foreground">{q.qArabic} (من قصة {q.story.titleArabic})</p></div>,
      options: shuffle(q.options).map((o) => ({ key: o, view: <span className="text-2xl">{o}</span> })) };
  }, []);
  return <ChoiceQuiz instruction="استمع إلى السؤال واختر الإجابة الصحيحة" makeRound={makeRound} onCorrect={onCorrect} />;
}
