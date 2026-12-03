import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, RotateCcw, Undo2, Volume2 } from "lucide-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { StageShell, shuffle } from "@/components/StageShell";
import { useRecordWrong } from "@/lib/stars";
import { playSuccess, playTryAgain, speak } from "@/lib/audio";
import { SENTENCE_EXAMPLES, isWordOrderCorrect, sentenceWords, wordBank } from "@/lib/sentences";

export const Route = createFileRoute("/stage-11")({
  head: () => ({ meta: [
    { title: "المرحلة 11: ترتيب الجملة والسؤال — Phonics Star Builder" },
    { name: "description", content: "شرح عربي لترتيب الجملة وأسئلة Yes وNo باستخدام be وdo وdoes، مع تدريبات ترتيب الكلمات والإجابات." },
    { property: "og:title", content: "ترتيب الجملة والسؤال — Phonics Star Builder" },
    { property: "og:description", content: "تعلّم تكوين الجمل وأسئلة نعم ولا مع أمثلة مسموعة وتدريبات النجوم." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 11: الجملة والسؤال" learn={<Learn />} quiz={(add) => <Practice onCorrect={add} />} />,
});

function Audio({ text }: { text: string }) {
  return <Button variant="secondary" aria-label={`استمع إلى ${text}`} onClick={() => speak(text)} className="h-auto whitespace-normal px-4 py-3 text-xl" dir="ltr"><Volume2 />{text}</Button>;
}
function Learn() {
  return <div className="mx-auto max-w-5xl space-y-8">
    <section className="text-center">
      <h2 className="mb-3 text-3xl font-bold text-primary">🧩 كيف نرتب الجملة؟</h2>
      <p className="text-xl leading-relaxed">نبدأ بمن يفعل، ثم الفعل، ثم الشيء الذي يقع عليه الفعل إن وجد.</p>
      <p className="my-4 text-2xl font-bold text-vowel">الفاعل ← الفعل ← المفعول به</p>
      <Audio text="We read books." /><p className="mt-2 text-lg">نحن نقرأ الكتب: We الفاعل، read الفعل، books المفعول به.</p>
      <p className="mt-3 text-lg">مع am وis وare نضع بعدها وصفًا أو اسمًا: He is happy. هو سعيد.</p>
    </section>
    <section className="border-t-2 border-border pt-6">
      <h2 className="mb-3 text-2xl font-bold text-primary">❓ سؤال جوابه Yes أو No</h2>
      <p className="mb-3 text-xl leading-relaxed">إذا كان في الجملة am أوis أوare، ننقله قبل الفاعل: I am → Am I، وHe is → Is he، وThey are → Are they.</p>
      <p className="mb-3 text-xl leading-relaxed">مع الأفعال العادية نبدأ بـ Do مع I وyou وwe وthey، وبـ Does مع he وshe وit، ثم الفاعل ثم الفعل في صورته الأصلية دون s.</p>
      <p className="mb-3 text-lg">He plays football. → Does he play football? وليس Does he plays football.</p>
      <p className="text-xl leading-relaxed">ننهي السؤال بعلامة ؟ الإنجليزية <b dir="ltr">?</b> ونجيب باختصار: Yes أوNo + الضمير + الفعل المساعد. عندما يسألك أحد Do you…? تجيب عن نفسك بـ Yes, I do. أوNo, I don't.</p>
    </section>
    <div className="grid gap-5 sm:grid-cols-2">
      {SENTENCE_EXAMPLES.map((e) => <article key={e.sentence} className="min-w-0 rounded-lg border-2 border-border bg-card p-5">
        <div className="mb-3 text-4xl">{e.emoji}</div><Audio text={e.sentence} /><p className="my-2 text-lg">{e.translation}</p>
        <Audio text={e.question} /><p className="my-2 text-lg">{e.questionArabic}</p>
        <div className="flex flex-wrap gap-2"><Audio text={e.yes} /><Audio text={e.no} /></div>
      </article>)}
    </div>
  </div>;
}

function Practice({ onCorrect }: { onCorrect: () => void }) {
  const [mode, setMode] = useState<"sentence" | "question" | "answer">("sentence");
  return <div className="mx-auto max-w-3xl">
    <div className="mb-6 flex flex-wrap justify-center gap-2" role="tablist" aria-label="نوع التدريب">
      {([['sentence', 'ترتيب الجملة'], ['question', 'صنع السؤال'], ['answer', 'إجابة Yes / No']] as const).map(([value, label]) => <Button key={value} role="tab" aria-selected={mode === value} variant={mode === value ? "default" : "secondary"} onClick={() => setMode(value)} className="h-auto whitespace-normal px-4 py-3 text-lg">{label}</Button>)}
    </div>
    <Exercise key={mode} mode={mode} onCorrect={onCorrect} />
  </div>;
}
function Exercise({ mode, onCorrect }: { mode: "sentence" | "question" | "answer"; onCorrect: () => void }) {
  const [index, setIndex] = useState(0);
  const recordWrong = useRecordWrong();
  const [selected, setSelected] = useState<number[]>([]);
  const [bank, setBank] = useState<string[]>(() => shuffle(wordBank(SENTENCE_EXAMPLES[0] ?? fail(), mode === "question")));
  const [status, setStatus] = useState<"idle" | "wrong" | "won">("idle");
  const [bad, setBad] = useState<string | null>(null);
  const e = SENTENCE_EXAMPLES[index];
  if (!e) return null;
  const target = mode === "question" ? e.question : e.sentence;
  const words = selected.map((i) => bank[i] ?? "");
  const positive = index % 2 === 0;
  const expected = positive ? e.yes : e.no;
  const reward = () => { if (status === "won") return; setStatus("won"); setBad(null); playSuccess(); onCorrect(); confetti({ particleCount: 120, spread: 85 }); };
  const wrong = (key: string) => { setStatus("wrong"); setBad(key); playTryAgain(); recordWrong(); };
  const next = () => {
    const n = (index + 1) % SENTENCE_EXAMPLES.length;
    const example = SENTENCE_EXAMPLES[n];
    if (!example) return;
    setIndex(n); setSelected([]); setBad(null); setStatus("idle"); setBank(shuffle(wordBank(example, mode === "question")));
  };
  const answers = positive ? [e.yes, e.no, "Yes, I am."] : [e.no, e.yes, "No, I am not."];
  return <section className="text-center">
    <p className="mb-3 text-lg text-muted-foreground">{index + 1} / {SENTENCE_EXAMPLES.length}</p>
    <h2 className="mb-4 text-2xl font-bold">{mode === "sentence" ? "رتّب الكلمات لتكوّن جملة" : mode === "question" ? "حوّل الجملة إلى سؤال" : `أجب بـ ${positive ? "Yes (نعم)" : "No (لا)"}`}</h2>
    <div className="mb-3 text-6xl">{e.emoji}</div>
    {mode !== "sentence" && <Audio text={mode === "question" ? e.sentence : e.question} />}
    <p className="my-4 text-xl">{mode === "answer" ? e.questionArabic : e.translation}</p>
    {mode === "answer" ? <div className="grid gap-3">{answers.map((answer) => <Button key={answer} disabled={status === "won"} onClick={() => answer === expected ? reward() : wrong(answer)} className={`h-auto whitespace-normal py-4 text-xl ${status === "won" && answer === expected ? "bg-success text-foreground" : bad === answer ? "bg-destructive text-destructive-foreground animate-shake" : ""}`} variant="secondary" dir="ltr">{answer}</Button>)}</div> : <>
      <div className={`mb-4 flex min-h-24 flex-wrap items-center justify-center gap-2 rounded-lg border-2 p-3 ${status === "won" ? "border-success bg-success/20" : status === "wrong" ? "border-destructive bg-destructive/15 animate-shake" : "border-border bg-card"}`} dir="ltr" aria-label="الجملة المرتبة">
        {selected.map((i) => <Button key={i} variant="outline" disabled={status === "won"} onClick={() => { setSelected((s) => s.filter((v) => v !== i)); setStatus("idle"); }} className="h-12 px-3 text-xl">{bank[i]}</Button>)}<span className="text-2xl">{mode === "question" ? "?" : "."}</span>
      </div>
      <div className="mb-5 flex min-h-20 flex-wrap justify-center gap-3" dir="ltr" aria-label="الكلمات المتاحة">
        {bank.map((word, i) => <Button key={i} variant="secondary" disabled={selected.includes(i) || status === "won"} onClick={() => { setSelected((s) => [...s, i]); setStatus("idle"); }} className="h-12 px-4 text-xl">{word}</Button>)}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="outline" aria-label="تراجع عن آخر كلمة" disabled={!selected.length || status === "won"} onClick={() => { setSelected((s) => s.slice(0, -1)); setStatus("idle"); }} size="icon"><Undo2 /></Button>
        <Button variant="outline" aria-label="أعد ترتيب الكلمات" disabled={status === "won"} onClick={() => { setSelected([]); setStatus("idle"); }} size="icon"><RotateCcw /></Button>
        <Button disabled={status === "won" || !selected.length} onClick={() => isWordOrderCorrect(words, target) ? reward() : wrong("order")} className="h-auto px-5 py-3 text-xl"><Check />تحقق</Button>
      </div>
    </>}
    <div role="status" className="mt-5 text-xl font-bold">{status === "won" ? <span className="text-success">أحسنت يا بطل! 🌟</span> : status === "wrong" ? <span className="text-destructive">حاول مرة أخرى، أنت قادر! 💪 {mode === "question" && e.family === "does" ? "بعد Does نستخدم الفعل دون s." : ""}</span> : null}</div>
    {status === "won" && <div className="mt-4 flex flex-wrap justify-center gap-3"><Audio text={mode === "answer" ? expected : target} /><Button onClick={next} className="h-auto px-5 py-3 text-xl">التالي<ArrowLeft /></Button></div>}
  </section>;
}
function fail(): never { throw new Error("Missing sentence examples"); }