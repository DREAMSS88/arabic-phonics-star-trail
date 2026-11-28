import { createFileRoute } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import { StageShell, ChoiceQuiz, shuffle, type Round } from "@/components/StageShell";
import { Button } from "@/components/ui/button";
import { speak } from "@/lib/audio";
import { R_GROUPS, makeRQuestion } from "@/lib/r-controlled";

export const Route = createFileRoute("/stage-8")({
  head: () => ({ meta: [
    { title: "المرحلة 8: الحروف مع R — Phonics Star Builder" },
    { name: "description", content: "تعلّم كيف يغيّر R صوت الحروف المتحركة مع ar وor وer وir وur، وأمثلة مصوّرة واختبار استماع." },
    { property: "og:title", content: "الحروف مع R — المرحلة 8 من Phonics Star Builder" },
    { property: "og:description", content: "اكتشف أصوات ar وor وer وir وur مع الكلمات والصور ومكافآت النجوم." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StageShell title="المرحلة 8: الحروف مع R" learn={<Learn />} quiz={(add) => <ChoiceQuiz instruction="استمع إلى الكلمة واختر الحرفين الناقصين 👂" makeRound={makeRound} onCorrect={add} />} />,
});

function Highlight({ word, team }: { word: string; team: string }) {
  const index = word.indexOf(team);
  if (index < 0) return <>{word}</>;
  return <>{word.slice(0, index)}<span className="text-vowel">{team}</span>{word.slice(index + team.length)}</>;
}

function Learn() {
  return (
    <div className="mx-auto max-w-6xl">
      <section className="mx-auto mb-8 max-w-3xl text-center">
        <h2 className="mb-3 font-display text-3xl font-extrabold text-primary">👑 حرف R المتسلّط</h2>
        <p className="text-xl leading-relaxed">عندما يأتي <b dir="ltr">r</b> بعد حرف متحرك، يغيّر صوته! فلا نسمع صوته القصير المعتاد ولا اسمه الطويل، بل نسمع صوتاً جديداً مع <b dir="ltr">r</b>.</p>
        <div className="my-4 flex flex-wrap items-center justify-center gap-3 font-display text-3xl font-extrabold" dir="ltr">
          <span className="text-vowel">a</span><span>+</span><span className="text-consonant">r</span><span>→</span>
          <Button onClick={() => speak("are")} className="h-auto rounded-2xl px-5 py-3 text-2xl" aria-label="استمع إلى صوت ar"><Volume2 /><span>ar</span></Button>
          <span>→</span><Button variant="secondary" onClick={() => speak("car")} className="h-auto rounded-2xl px-5 py-3 text-2xl" aria-label="استمع إلى كلمة car">🚗 <Highlight word="car" team="ar" /></Button>
        </div>
        <p className="text-lg leading-relaxed text-muted-foreground">في <b dir="ltr">car</b> نسمع «آر». والمجموعات <b dir="ltr">er · ir · ur</b> لها غالباً الصوت نفسه في الإنجليزية الأمريكية، رغم اختلاف الحروف.</p>
      </section>
      <div className="grid gap-5 md:grid-cols-2" dir="ltr">
        {R_GROUPS.map((group) => (
          <section key={group.team} className="min-w-0 rounded-3xl border-4 border-vowel bg-card p-4 shadow-pop">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Button onClick={() => speak(group.sound)} aria-label={`استمع إلى صوت ${group.team}`} className="h-20 w-24 shrink-0 flex-col rounded-2xl bg-vowel text-primary-foreground hover:bg-vowel/90 active:scale-95">
                <span className="font-display text-4xl font-extrabold">{group.team}</span><Volume2 aria-hidden="true" />
              </Button>
              <span dir="rtl" className="text-2xl font-bold text-vowel">{group.arabic}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {group.words.map(({ word, emoji }) => (
                <Button key={word} variant="secondary" onClick={() => speak(word)} aria-label={`استمع إلى كلمة ${word}`} className="h-auto min-w-0 flex-col gap-2 whitespace-normal rounded-2xl px-1 py-4 transition-transform hover:-translate-y-1 motion-reduce:transform-none">
                  <span className="text-4xl" aria-hidden="true">{emoji}</span>
                  <span className="font-display text-lg font-extrabold"><Highlight word={word} team={group.team} /></span>
                </Button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function makeRound(): Round {
  const question = makeRQuestion();
  return {
    say: question.word,
    answer: question.answer,
    prompt: <div className="mb-8 rounded-3xl bg-card p-6 shadow-pop" dir="ltr"><div className="text-7xl">{question.emoji}</div><div className="mt-2 font-display text-5xl font-extrabold">{question.gap}</div></div>,
    options: shuffle(question.options).map((team) => ({ key: team, view: team })),
  };
}