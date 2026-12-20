"use client";

import { useEffect, useRef, useState } from "react";
import { useProto } from "@/lib/proto-store";
import { getQuiz } from "@/lib/quiz";
import { sideLabels, type End, type Side } from "@/lib/raju-data";
import { Icon } from "./Icons";
import { Sheet } from "./Sheet";
import { focusRing, primaryButton, secondaryButton } from "./styles";

/** Tactics from the card and things to spot, three answers each. Ends with the cues to read again. */
export function CueQuiz({ side, end, onClose }: { side: Side; end: End; onClose: () => void }) {
  const { actions } = useProto();
  const questions = getQuiz(side, end);
  /** The option picked for each question so far. */
  const [picks, setPicks] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  // Moves the reader to each new question. The sheet itself takes focus first.
  useEffect(() => {
    if (started.current) heading.current?.focus();
    started.current = true;
  }, [index]);

  function next() {
    if (index + 1 === questions.length) actions.update({ quizDone: true });
    setIndex(index + 1);
  }

  function restart() {
    setPicks([]);
    setIndex(0);
  }

  const missed = questions.filter((item, i) => picks[i] !== item.answer);
  const item = questions[index];

  if (!item) {
    return (
      <Sheet title="Cue quiz" height="tall" onClose={onClose}>
        <h3 ref={heading} tabIndex={-1} className="text-display-score text-heading outline-none">{questions.length - missed.length} of {questions.length} right</h3>
        <p className="mt-1 text-body text-secondary">{missed.length ? `Read ${missed.length === 1 ? "this" : "these"} again before you walk out.` : "You know your cues. Switch off and enjoy it."}</p>
        <ul className="mt-3 divide-y divide-(--color-border-divider)">
          {missed.map((question) => <li key={question.id} className="py-3 text-body text-primary">{question.cue}</li>)}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={restart} className={secondaryButton}>Try again</button>
          <button type="button" onClick={onClose} className={primaryButton}>Done</button>
        </div>
      </Sheet>
    );
  }

  const pick = picks[index];
  const answered = pick !== undefined;
  const right = pick === item.answer;
  return (
    <Sheet title="Cue quiz" height="tall" onClose={onClose}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption text-secondary">{sideLabels[side]} · Question {index + 1} of {questions.length}</p>
        <span className="rounded-full border border-strong px-2 py-0.5 text-caption text-muted">{item.kind}</span>
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-1">
        {questions.map((question, i) => <span key={question.id} className={`h-1 flex-1 rounded-full ${i <= index ? "bg-brand-strong" : "bg-muted"}`} />)}
      </div>
      <h3 ref={heading} tabIndex={-1} className="mt-4 text-h2 text-heading outline-none">{item.question}</h3>
      <div role="group" aria-label="Answers" className="mt-3 space-y-2">
        {item.options.map((option, i) => {
          const isAnswer = answered && i === item.answer;
          const isWrong = answered && i === pick && !right;
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => setPicks([...picks, i])}
              className={`flex min-h-12 w-full items-center gap-2 rounded-xl border px-4 py-2 text-left text-body-medium text-primary ${focusRing} ${isAnswer ? "border-(--color-bg-brand-strong) bg-brand-subtle" : isWrong ? "border-(--color-text-danger) bg-danger-subtle" : "border-strong bg-page"}`}
            >
              <span className="flex-1">{option}</span>
              {isAnswer && <><Icon name="check" className="size-5 text-brand-strong" /><span className="sr-only">, right answer</span></>}
              {isWrong && <><Icon name="close" className="size-5 text-danger" /><span className="sr-only">, your answer</span></>}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-4 min-h-10 text-body text-primary">
        {answered && <><strong className="font-semibold">{right ? "Right." : "Not quite."}</strong> {item.cue}</>}
      </p>
      {answered && (
        <button type="button" autoFocus onClick={next} className={`mt-3 ${primaryButton}`}>
          {index + 1 < questions.length ? "Next question" : "See your score"}
        </button>
      )}
    </Sheet>
  );
}
