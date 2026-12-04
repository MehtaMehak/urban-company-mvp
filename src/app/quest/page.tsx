"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Leaf,
  ListChecks,
  Lock,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonStyles } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import {
  questBadges,
  questChallenge,
  questFact,
  questQuiz,
  seasonalTip,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/store";
import type { QuestActivityId } from "@/lib/types";
import { cn } from "@/lib/utils";

const TOTAL_ACTIVITIES = 4;

const activityToBadge = Object.fromEntries(
  questBadges.map((badge) => [badge.activityId, badge.id]),
) as Record<QuestActivityId, string>;

export default function QuestPage() {
  const { customer, dispatch } = useDemo();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const completed = customer.quest.completedActivityIds;
  const progress = completed.length;
  const quizComplete = customer.quest.quizScore !== null;
  const currentQuestion = questQuiz.questions[step];
  const isLastQuestion = step === questQuiz.questions.length - 1;
  const selectedIsCorrect =
    selected !== null && selected === currentQuestion.correctIndex;

  function handleOptionKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;

    event.preventDefault();
    if (revealed) return;

    const count = currentQuestion.options.length;
    if (count === 0) return;

    const target = event.target as HTMLButtonElement;
    const currentIndex = optionRefs.current.indexOf(target);
    const base = currentIndex < 0 ? 0 : currentIndex;
    let nextIndex: number;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = (base + 1) % count;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = (base - 1 + count) % count;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = count - 1;
        break;
      default:
        return;
    }

    setSelected(nextIndex);
    optionRefs.current[nextIndex]?.focus();
  }

  const answerAnnouncement = revealed
    ? `${selectedIsCorrect ? "Correct" : "Worth knowing"}. ${currentQuestion.explanation}`
    : "";
  const completionAnnouncement = quizComplete
    ? `You scored ${customer.quest.quizScore} out of ${questQuiz.questions.length}. The badge is yours for completing the activity. The score is just for this week’s learning.`
    : "";
  const announcement = quizComplete
    ? completionAnnouncement
    : answerAnnouncement;

  function checkAnswer() {
    if (selected === null) return;
    setAnswers((previous) => {
      const next = [...previous];
      next[step] = selected;
      return next;
    });
    setRevealed(true);
  }

  function advanceQuiz() {
    if (isLastQuestion) {
      const score = answers.reduce(
        (total, answer, index) =>
          answer === questQuiz.questions[index].correctIndex ? total + 1 : total,
        0,
      );
      dispatch({ type: "COMPLETE_QUIZ", answers, score });
      return;
    }

    setStep((current) => current + 1);
    setSelected(null);
    setRevealed(false);
  }

  function completeActivity(activityId: QuestActivityId) {
    dispatch({
      type: "COMPLETE_ACTIVITY",
      activityId,
      badgeId: activityToBadge[activityId],
    });
  }

  const badgeLabels = new Map(
    questBadges.map((badge) => [badge.activityId, badge.label]),
  );

  return (
    <div className="pb-10">
      <PageHeader
        eyebrow="Weekly, not daily"
        title="Home Quest"
        subtitle="A short set of useful home-care activities. There are no streaks, pressure reminders or required check-ins."
        backHref="/"
      />

      <div className="mt-5 px-5">
        <div className="rounded-[24px] border border-line bg-mist p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
                This week
              </p>
              <h2 className="mt-1 text-[19px] font-extrabold tracking-[-0.025em] text-ink">
                {progress} of {TOTAL_ACTIVITIES} activities
              </h2>
            </div>
            <StatusPill tone={progress === TOTAL_ACTIVITIES ? "success" : "teal"}>
              {progress === TOTAL_ACTIVITIES ? "Week complete" : "In progress"}
            </StatusPill>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-mist-deep"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_ACTIVITIES}
            aria-valuenow={progress}
            aria-label="Home Quest progress"
          >
            <div
              className="h-full rounded-full bg-teal transition-[width] duration-300"
              style={{ width: `${(progress / TOTAL_ACTIVITIES) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-[10px] leading-4 text-muted">
            Complete any activity in any order. Your progress is saved for this
            browser demo.
          </p>
        </div>
      </div>

      <section className="mt-6 px-5">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={15} className="text-teal-dark" aria-hidden="true" />
          <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
            Weekly quiz
          </h2>
        </div>

        <div className="rounded-[24px] border border-line bg-paper p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-teal-dark">
                {questQuiz.title}
              </p>
              <p className="mt-1 text-[10px] leading-4 text-muted">
                {questQuiz.intro}
              </p>
            </div>
            <StatusPill tone={quizComplete ? "success" : "neutral"}>
              {quizComplete ? "Complete" : `${step + 1}/${questQuiz.questions.length}`}
            </StatusPill>
          </div>

          {quizComplete ? (
            <div className="mt-4">
              <div className="rounded-2xl bg-mist px-4 py-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    size={18}
                    className="text-success"
                    aria-hidden="true"
                  />
                  <p className="text-[13px] font-extrabold text-ink">
                    You scored {customer.quest.quizScore} out of{" "}
                    {questQuiz.questions.length}
                  </p>
                </div>
                <p className="mt-1.5 text-[10px] leading-4 text-muted">
                  The badge is yours for completing the activity. The score is
                  just for this week’s learning.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen((open) => !open)}
                aria-expanded={reviewOpen}
                aria-controls="quest-review-answers"
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-dark"
              >
                {reviewOpen ? "Hide answers" : "Review answers"}
                {reviewOpen ? (
                  <ChevronUp size={13} aria-hidden="true" />
                ) : (
                  <ChevronDown size={13} aria-hidden="true" />
                )}
              </button>
              {reviewOpen ? (
                <div id="quest-review-answers" className="mt-3 space-y-3">
                  {questQuiz.questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="rounded-2xl border border-line px-3.5 py-3"
                    >
                      <p className="text-[11px] font-bold leading-4 text-ink">
                        {index + 1}. {question.prompt}
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-success">
                        Answer: {question.options[question.correctIndex]}
                      </p>
                      <p className="mt-1 text-[10px] leading-4 text-muted">
                        {question.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-4">
              <div className="mb-3 flex items-center gap-1">
                {questQuiz.questions.map((question, index) => (
                  <span
                    key={question.id}
                    className={cn(
                      "h-1.5 flex-1 rounded-full",
                      index < step
                        ? "bg-teal"
                        : index === step
                          ? "bg-ink"
                          : "bg-mist-deep",
                    )}
                  />
                ))}
              </div>
              <h3 className="text-[15px] font-extrabold leading-5 tracking-[-0.015em] text-ink">
                {currentQuestion.prompt}
              </h3>
              <div
                className="mt-3 space-y-2"
                role="radiogroup"
                aria-label={currentQuestion.prompt}
                onKeyDown={handleOptionKeyDown}
              >
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selected === index;
                  const isCorrect = currentQuestion.correctIndex === index;
                  const showCorrect = revealed && isCorrect;
                  const showWrong = revealed && isSelected && !isCorrect;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        if (revealed) return;
                        setSelected(index);
                      }}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={
                        isSelected ? 0 : selected === null && index === 0 ? 0 : -1
                      }
                      ref={(node) => {
                        optionRefs.current[index] = node;
                      }}
                      disabled={revealed}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left text-[11px] font-semibold leading-4 transition-colors disabled:cursor-default",
                        showCorrect &&
                          "border-teal bg-teal-soft text-[#2f5c5a]",
                        showWrong &&
                          "border-[#dfb9af] bg-[#fbf1ee] text-[#7d4539]",
                        !showCorrect &&
                          !showWrong &&
                          (isSelected
                            ? "border-ink bg-mist text-ink"
                            : "border-line text-ink-soft hover:bg-mist"),
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-extrabold",
                          showCorrect
                            ? "border-teal bg-teal text-white"
                            : showWrong
                              ? "border-[#c98e7f] text-[#7d4539]"
                              : isSelected
                                ? "border-ink bg-ink text-paper"
                                : "border-line text-muted",
                        )}
                      >
                        {showCorrect ? (
                          <Check size={10} strokeWidth={3} aria-hidden="true" />
                        ) : (
                          String.fromCharCode(65 + index)
                        )}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {revealed ? (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mt-3 rounded-2xl px-3.5 py-3",
                    selectedIsCorrect
                      ? "bg-teal-soft text-[#345e5c]"
                      : "bg-sand text-[#6f6049]",
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em]">
                    {selectedIsCorrect ? "Correct" : "Worth knowing"}
                  </p>
                  <p className="mt-1 text-[10px] leading-4">
                    {currentQuestion.explanation}
                  </p>
                </div>
              ) : null}

              <Button
                type="button"
                onClick={revealed ? advanceQuiz : checkAnswer}
                disabled={selected === null}
                className="mt-4 w-full"
              >
                {revealed
                  ? isLastQuestion
                    ? "Finish quiz"
                    : "Next question"
                  : "Check answer"}
                <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="mt-6 px-5">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen size={15} className="text-teal-dark" aria-hidden="true" />
          <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
            A useful fact
          </h2>
        </div>
        <div className="rounded-[24px] border border-line bg-paper p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[14px] font-extrabold leading-[19px] text-ink">
              {questFact.title}
            </h3>
            {completed.includes("fact") ? (
              <CheckCircle2
                size={18}
                className="shrink-0 text-success"
                aria-hidden="true"
              />
            ) : null}
          </div>
          <p className="mt-2 text-[11px] leading-[17px] text-muted">
            {questFact.body}
          </p>
          {completed.includes("fact") ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-success">
              <Check size={12} aria-hidden="true" />
              Explored this week
            </p>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => completeActivity("fact")}
              className="mt-3"
            >
              {questFact.actionLabel}
              <ArrowRight size={12} aria-hidden="true" />
            </Button>
          )}
        </div>
      </section>

      <section className="mt-6 px-5">
        <div className="mb-3 flex items-center gap-2">
          <ListChecks size={15} className="text-teal-dark" aria-hidden="true" />
          <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
            Small challenge
          </h2>
        </div>
        <div className="rounded-[24px] border border-line bg-paper p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[14px] font-extrabold leading-[19px] text-ink">
              {questChallenge.title}
            </h3>
            {completed.includes("challenge") ? (
              <CheckCircle2
                size={18}
                className="shrink-0 text-success"
                aria-hidden="true"
              />
            ) : null}
          </div>
          <p className="mt-2 text-[11px] leading-[17px] text-muted">
            {questChallenge.body}
          </p>
          <ol className="mt-3 space-y-2">
            {questChallenge.steps.map((item, index) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[10px] leading-4 text-muted"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mist text-[9px] font-bold text-ink">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
          {completed.includes("challenge") ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-success">
              <Check size={12} aria-hidden="true" />
              Completed this week
            </p>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => completeActivity("challenge")}
              className="mt-3"
            >
              {questChallenge.actionLabel}
              <ArrowRight size={12} aria-hidden="true" />
            </Button>
          )}
        </div>
      </section>

      <section className="mt-6 px-5">
        <div className="mb-3 flex items-center gap-2">
          <Leaf size={15} className="text-[#7a6030]" aria-hidden="true" />
          <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
            Seasonal tip
          </h2>
        </div>
        <div className="rounded-[24px] bg-sand p-4">
          <h3 className="text-[14px] font-extrabold leading-[19px] text-ink">
            {seasonalTip.title}
          </h3>
          <p className="mt-2 text-[11px] leading-[17px] text-[#6f6049]">
            {seasonalTip.body}
          </p>
          {completed.includes("tip") ? (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-[#5d6e46]">
              <Check size={12} aria-hidden="true" />
              Saved for this week
            </p>
          ) : (
            <button
              type="button"
              onClick={() => completeActivity("tip")}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#6b5128]"
            >
              {seasonalTip.actionLabel}
              <ArrowRight size={12} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>

      <section className="mt-7 px-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-extrabold tracking-[-0.025em] text-ink">
              Weekly badges
            </h2>
            <p className="mt-0.5 text-[10px] text-muted">
              One badge per completed activity.
            </p>
          </div>
          <Award size={18} className="text-muted-soft" aria-hidden="true" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {questBadges.map((badge) => {
            const earned = customer.quest.badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={cn(
                  "rounded-2xl border px-3 py-3",
                  earned
                    ? "border-[#cce6e3] bg-teal-soft"
                    : "border-line bg-mist",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full",
                      earned
                        ? "bg-teal text-white"
                        : "bg-mist-deep text-ink-soft",
                    )}
                  >
                    {earned ? (
                      <Award size={14} aria-hidden="true" />
                    ) : (
                      <Lock size={12} aria-hidden="true" />
                    )}
                  </span>
                  {earned ? (
                    <CheckCircle2
                      size={14}
                      className="text-success"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <p
                  className={cn(
                    "mt-2 text-[10px] font-extrabold",
                    earned ? "text-[#2f5c5a]" : "text-ink-soft",
                  )}
                >
                  {badge.label}
                </p>
                <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
                  {earned
                    ? "Earned"
                    : badgeLabels.get(badge.activityId)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-7 px-5">
        <div className="rounded-2xl bg-mist px-3.5 py-3 text-[10px] leading-[15px] text-ink-soft">
          This week is designed to be useful whenever you return. No daily
          streak, no loss framing and no push notification.
        </div>
        <Link
          href="/reminders"
          className={buttonStyles("secondary", "sm") + " mt-3 w-full"}
        >
          Open my reminders
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </p>
    </div>
  );
}
