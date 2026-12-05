import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoiceQuiz, StageShell, shuffle, type Round } from "@/components/StageShell";
import { speak } from "@/lib/audio";
import { ALL_QUESTIONS, G_STORY, G_WORDS, PYRAMIDS, STORIES, cleanWord, pickQuestion, pyramidRows } from "@/lib/stories";

export const Route = createFileRoute("/stage-12")({
  head: () => ({ meta: [
    { title: "المرحلة 12: وقت القصة — Phonics Star Builder" },
    { name: "description", content: "قصص قصيرة مسموعة ومترجمة مع أسئلة فهم ونجوم." },
    { property: "og:title", content: "وقت القصة — Phonics Star Builder" },
    { property: "og:description", content: "قصص قصيرة مسموعة مع أسئلة فهم للأطفال." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 12: وقت القصة" learn={<Learn />} quiz={(add) => <Quiz onCorrect={add} />} />,
});

function Learn() {
  return <div className="mx-auto max-w-4xl space-y-8">
    <Pyramids />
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
    <GStory />
  </div>;
}

function Pyramids() {
  return <section className="rounded-lg border-2 border-border bg-card p-5">
    <h2 className="mb-2 text-center text-2xl font-bold text-primary">🔺 القراءة الهرمية</h2>
    <p className="mb-5 text-center text-lg">نقرأ كلمة، ثم نضيف كلمة في كل سطر حتى تكتمل الجملة. اضغط على أي سطر لتسمعه.</p>
    <div className="grid gap-6 md:grid-cols-2">{PYRAMIDS.map((p) => <div key={p.sentence} className="min-w-0 text-center">
      <div className="mb-2 text-5xl">{p.emoji}</div>
      <div className="flex flex-col items-center gap-1" dir="ltr">{pyramidRows(p.sentence).map((row) => <button key={row} onClick={() => speak(row)} className="max-w-full rounded-md border-2 border-border bg-background px-3 py-1 font-display text-xl font-bold hover:border-primary">{row}</button>)}</div>
      <p className="mt-2 text-lg text-muted-foreground">{p.arabic}</p>
    </div>)}</div>
  </section>;
}

function GStory() {
  return <article className="rounded-lg border-2 border-primary bg-card p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-2xl font-bold text-primary"><span className="text-4xl">{G_STORY.emoji}</span> <span dir="ltr">{G_STORY.title}</span> — {G_STORY.titleArabic} <span className="text-base">(مستوى متقدم)</span></h2>
      <Button onClick={() => speak(G_STORY.lines.map((l) => l.en).join(" "))} className="h-auto px-4 py-3 text-lg"><Volume2 />اقرأ القصة</Button>
    </div>
    <p className="mb-2 text-lg"><span className="font-bold text-vowel">G ناعمة /ج/</span> غالبًا قبل e وi وy، مثل giant وgentle. <span className="font-bold text-consonant">G ثقيلة /ق مصرية/</span> قبل a وo وu وبقية الحروف، مثل gate وgoat.</p>
    <p className="mb-4 text-lg">انتبه للاستثناءات: get وgiggled تُنطقان ثقيلة رغم e وi. اضغط على أي كلمة ملوّنة لتسمعها.</p>
    <ul className="space-y-4">{G_STORY.lines.map((l) => <li key={l.en}>
      <p className="flex flex-wrap gap-x-2 text-2xl leading-loose" dir="ltr">{l.en.split(" ").map((w, i) => {
        const kind = G_WORDS[cleanWord(w)];
        return kind ? <button key={i} onClick={() => speak(cleanWord(w))} className={`rounded px-1 font-bold underline ${kind === "soft" ? "bg-vowel/15 text-vowel" : "bg-consonant/15 text-consonant"}`}>{w}</button> : <span key={i}>{w}</span>;
      })}<button aria-label={`استمع إلى ${l.en}`} onClick={() => speak(l.en)}><Volume2 className="size-6" /></button></p>
      <p className="text-lg text-muted-foreground">{l.ar}</p>
    </li>)}</ul>
  </article>;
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
