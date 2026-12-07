import { useState, type DragEvent } from "react";
import { ArrowLeft, RotateCcw, Undo2 } from "lucide-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { shuffle } from "@/components/StageShell";
import { isNextWordCorrect, punctuationFor, sentenceWords, wordBank, type SentenceExample } from "@/lib/sentences";
import { playPop, playSnap, playSuccess, playTryAgain, speak, stopSpeech } from "@/lib/audio";
import { useRecordWrong } from "@/lib/stars";

const BLOCK_STYLES = [
  "bg-primary text-primary-foreground",
  "bg-vowel text-primary-foreground",
  "bg-consonant text-primary-foreground",
  "bg-star text-star-foreground",
  "bg-secondary text-secondary-foreground",
];

export function SentenceTrain({ example, mode, index, count, onCorrect, onNext }: {
  example: SentenceExample;
  mode: "sentence" | "question";
  index: number;
  count: number;
  onCorrect: () => void;
  onNext: () => void;
}) {
  const target = mode === "question" ? example.question : example.sentence;
  const targetWords = sentenceWords(target);
  const [bank] = useState(() => shuffle(wordBank(example, mode === "question")));
  const [placed, setPlaced] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const [badPunctuation, setBadPunctuation] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [won, setWon] = useState(false);
  const recordWrong = useRecordWrong();

  const wobble = () => { playTryAgain(); recordWrong(); };
  const placeWord = (bankIndex: number) => {
    const word = bank[bankIndex];
    if (!word || won || placed.includes(bankIndex)) return;
    if (isNextWordCorrect(word, placed.length, target)) {
      setPlaced((current) => [...current, bankIndex]);
      setBad(null);
      playSnap();
    } else {
      setBad(bankIndex);
      wobble();
      setTimeout(() => setBad((current) => current === bankIndex ? null : current), 500);
    }
  };
  const finish = (mark: string) => {
    if (won || placed.length !== targetWords.length) return;
    if (mark !== punctuationFor(target)) {
      setBadPunctuation(mark);
      wobble();
      setTimeout(() => setBadPunctuation(null), 500);
      return;
    }
    setWon(true);
    setBadPunctuation(null);
    playSuccess();
    onCorrect();
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.7 } });
    confetti({ particleCount: 70, spread: 55, origin: { x: 0.25, y: 0.85 } });
    setTimeout(() => speak(target), 250);
  };
  const dropWord = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    placeWord(Number(event.dataTransfer.getData("text/word-index")));
  };
  const reset = () => { stopSpeech(); setPlaced([]); setWon(false); setBad(null); setBadPunctuation(null); };

  return <section className="text-center">
    <p className="mb-2 text-lg text-muted-foreground">{index + 1} / {count}</p>
    <h2 className="mb-2 text-2xl font-bold">{mode === "sentence" ? "🚂 قُد قطار الجملة" : "🚀 ابنِ سؤالًا فضائيًا"}</h2>
    <p className="mb-5 text-lg text-muted-foreground">اسحب الكتل بالترتيب أو اضغط عليها، ثم أضف العلامة الأخيرة.</p>

    <Button variant="outline" onClick={() => setHint((value) => !value)} aria-expanded={hint} className="mb-4 h-auto px-5 py-3 text-xl">💡 تلميح <span aria-hidden="true">👽</span></Button>
    {hint && <div className="mx-auto mb-5 flex w-fit items-center gap-4 rounded-3xl border-2 border-primary bg-card px-6 py-4 shadow-pop" role="status">
      <span className="text-5xl" aria-hidden="true">👽</span><span className="text-6xl" aria-label="صورة التلميح">{example.emoji}</span><span className="max-w-36 text-lg font-bold">فكّر في الصورة!</span>
    </div>}

    <div className={`relative mb-5 rounded-3xl border-4 p-4 transition-colors ${won ? "border-success bg-success/20 shadow-karaoke" : "border-primary bg-card"}`} dir="ltr" aria-label="مسار الجملة" onDragOver={(event) => event.preventDefault()} onDrop={dropWord}>
      <div className="absolute inset-x-5 bottom-3 -z-0 border-b-4 border-dashed border-primary/40" />
      <div className="relative z-10 flex min-h-28 flex-wrap items-center justify-center gap-2">
        {targetWords.map((_, slot) => {
          const bankIndex = placed[slot];
          const word = bankIndex === undefined ? undefined : bank[bankIndex];
          return <div key={slot} className={`flex min-h-14 min-w-20 items-center justify-center rounded-2xl border-2 px-3 py-2 font-display text-2xl font-bold ${word ? "bg-secondary text-secondary-foreground shadow-pop" : "border-dashed border-primary/50 bg-background text-muted-foreground"}`}>
            {word ?? slot + 1}
          </div>;
        })}
        <div aria-label="خانة علامة الترقيم" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); event.stopPropagation(); finish(event.dataTransfer.getData("text/punctuation")); }} className={`flex size-14 items-center justify-center rounded-full border-4 font-display text-3xl font-bold ${won ? "border-success bg-star text-star-foreground" : "border-dashed border-vowel bg-background text-vowel"}`}>
          {won ? punctuationFor(target) : "✨"}
        </div>
      </div>
      {won && <div className="absolute -top-8 left-4 text-6xl animate-rocket-launch" aria-label="انطلاق الصاروخ">🚀</div>}
    </div>

    <div className="mb-5 flex min-h-24 flex-wrap justify-center gap-3" dir="ltr" aria-label="كتل الكلمات">
      {bank.map((word, bankIndex) => {
        const used = placed.includes(bankIndex);
        return <button key={`${word}-${bankIndex}`} draggable={!used && !won} disabled={used || won}
          onDragStart={(event) => event.dataTransfer.setData("text/word-index", String(bankIndex))}
          onClick={() => placeWord(bankIndex)}
          className={`rounded-2xl border-4 border-foreground/10 px-5 py-3 font-display text-2xl font-extrabold shadow-pop transition hover:-translate-y-1 active:scale-95 disabled:cursor-default disabled:opacity-25 ${BLOCK_STYLES[bankIndex % BLOCK_STYLES.length]} ${bad === bankIndex ? "animate-shake ring-4 ring-destructive" : ""} ${!used && !won ? "animate-block-bounce" : ""}`}
          style={{ animationDelay: `${bankIndex * 90}ms` }}>{word}</button>;
      })}
    </div>

    {placed.length === targetWords.length && <div className="mb-5 rounded-3xl border-2 border-vowel bg-card p-4" aria-label="خاتمة علامة الترقيم">
      <p className="mb-3 text-xl font-bold">اللمسة الأخيرة: هل هي جملة أم سؤال؟</p>
      <div className="flex justify-center gap-4" dir="ltr">
        {([".", "?"] as const).map((mark) => <button key={mark} draggable={!won} disabled={won}
          onDragStart={(event) => event.dataTransfer.setData("text/punctuation", mark)} onClick={() => finish(mark)}
          className={`size-16 rounded-2xl border-4 border-primary bg-star font-display text-4xl font-extrabold text-star-foreground shadow-pop transition hover:scale-110 ${badPunctuation === mark ? "animate-shake border-destructive bg-destructive text-destructive-foreground" : ""}`}>{mark}</button>)}
      </div>
    </div>}

    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="outline" aria-label="تراجع عن آخر كتلة" disabled={!placed.length || won} onClick={() => { setPlaced((current) => current.slice(0, -1)); playPop(); }} size="icon"><Undo2 /></Button>
      <Button variant="outline" aria-label="أعد بناء الجملة" disabled={!placed.length && !won} onClick={reset} size="icon"><RotateCcw /></Button>
    </div>
    <div role="status" className="mt-4 min-h-8 text-xl font-bold">
      {won ? <span className="text-success">اكتملت الجملة! انطلق الصاروخ! 🌟</span> : bad !== null || badPunctuation ? <span className="text-destructive">هززنا الكتلة قليلًا! جرّب مكانًا آخر 💪</span> : null}
    </div>
    {won && <Button onClick={onNext} className="mt-3 h-auto px-6 py-3 text-xl">المهمة التالية<ArrowLeft /></Button>}
  </section>;
}
