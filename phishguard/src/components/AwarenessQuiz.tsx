import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS, shuffleQuestionIds } from '../modules/quiz';
import { QuizState } from '../modules/types';

interface AwarenessQuizProps {
  quizState: QuizState;
  onUpdateQuiz: (next: QuizState) => void;
}

export const AwarenessQuiz: React.FC<AwarenessQuizProps> = ({ quizState, onUpdateQuiz }) => {
  const [validationNotice, setValidationNotice] = useState<string>('');

  const orderedQuestions = useMemo(() => {
    const map = new Map(QUIZ_QUESTIONS.map((q) => [q.id, q]));
    const mapped = (quizState.questionOrder || [])
      .map((id) => map.get(id))
      .filter((q): q is (typeof QUIZ_QUESTIONS)[number] => Boolean(q));
    if (mapped.length !== QUIZ_QUESTIONS.length) {
      return QUIZ_QUESTIONS;
    }
    return mapped;
  }, [quizState.questionOrder]);

  const total = orderedQuestions.length;
  const safeIndex = Math.min(Math.max(0, quizState.currentIndex), total - 1);
  const currentQ = orderedQuestions[safeIndex] || orderedQuestions[0];
  const answeredCount = Object.keys(quizState.answers).length;
  const progressPct = Math.round(((safeIndex + 1) / total) * 100);

  const handleSelectOption = (optionIndex: number) => {
    if (quizState.submitted) return;
    setValidationNotice('');
    onUpdateQuiz({
      ...quizState,
      answers: {
        ...quizState.answers,
        [currentQ.id]: optionIndex,
      },
    });
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      onUpdateQuiz({ ...quizState, currentIndex: safeIndex - 1 });
    }
  };

  const handleNext = () => {
    if (safeIndex < total - 1) {
      onUpdateQuiz({ ...quizState, currentIndex: safeIndex + 1 });
    }
  };

  const handleJump = (index: number) => {
    onUpdateQuiz({ ...quizState, currentIndex: index });
  };

  const handleSubmitQuiz = () => {
    if (answeredCount < total) {
      const unansweredIdx = orderedQuestions.findIndex(
        (q) => quizState.answers[q.id] === undefined
      );
      setValidationNotice(
        `You have answered ${answeredCount} of ${total} questions. Please answer Question ${unansweredIdx + 1} (and any remaining questions) before submitting.`
      );
      if (unansweredIdx >= 0) {
        onUpdateQuiz({ ...quizState, currentIndex: unansweredIdx });
      }
      return;
    }

    const score = orderedQuestions.reduce((acc, q) => {
      return acc + (quizState.answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);

    setValidationNotice('');
    onUpdateQuiz({
      ...quizState,
      submitted: true,
      score,
      completedAt: new Date().toISOString(),
    });
  };

  const handleRestart = () => {
    setValidationNotice('');
    onUpdateQuiz({
      questionOrder: shuffleQuestionIds(),
      currentIndex: 0,
      answers: {},
      submitted: false,
      score: 0,
      completedAt: null,
    });
  };

  if (quizState.submitted) {
    const percentage = Math.round((quizState.score / total) * 100);
    const tier =
      percentage >= 85
        ? 'Cybersecurity Defender'
        : percentage >= 65
          ? 'Proficient Analyst'
          : 'Developing Awareness';

    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
                Quiz Completed · {tier}
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
                Final Awareness Score: {quizState.score} / {total} ({percentage}%)
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Review every question below along with detailed explanations for both correct and missed items. Restarting generates a freshly randomized question sequence.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Restart Quiz (Reshuffle)
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {orderedQuestions.map((q, idx) => {
            const userAnswer = quizState.answers[q.id];
            const isCorrect = userAnswer === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Question {idx + 1} · {q.topic}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        Incorrect
                      </>
                    )}
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {q.question}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A]">
                    <div className="text-slate-500 dark:text-slate-400 mb-0.5">Your Answer</div>
                    <div
                      className={`font-medium ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-red-700 dark:text-red-300'
                      }`}
                    >
                      {userAnswer !== undefined ? q.options[userAnswer] : 'Not answered'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A]">
                    <div className="text-slate-500 dark:text-slate-400 mb-0.5">Correct Answer</div>
                    <div className="font-medium text-emerald-700 dark:text-emerald-300">
                      {q.options[q.correctIndex]}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    Explanation:
                  </strong>{' '}
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const selectedOption = quizState.answers[currentQ.id];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Cybersecurity Awareness Quiz
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Test your defense skills across {total} randomized questions covering phishing emails, URL inspection, email spoofing, SPF/DKIM/DMARC, HTTPS myths, OTP scams, and attachments.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs text-cyan-700 dark:text-cyan-400">
              <Shuffle className="w-3.5 h-3.5" />
              Randomized Order
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              Answered: {answeredCount} / {total}
            </span>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Question {safeIndex + 1} of {total} · {currentQ.topic}
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {progressPct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 dark:bg-cyan-500 rounded-full transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {orderedQuestions.map((q, idx) => {
            const isCurrent = idx === safeIndex;
            const isAnswered = quizState.answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleJump(idx)}
                aria-label={`Jump to question ${idx + 1}`}
                className={`w-8 h-8 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : isAnswered
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-cyan-400">
          <GraduationCap className="w-4 h-4" />
          <span>{currentQ.topic}</span>
        </div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
          {currentQ.question}
        </h2>

        <div className="space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 dark:border-cyan-500 bg-blue-50/70 dark:bg-slate-800/80 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#080D1A] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-semibold shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 dark:bg-cyan-500 text-white dark:text-slate-950'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-sm leading-relaxed">{opt}</span>
              </button>
            );
          })}
        </div>

        {validationNotice && (
          <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200">
            {validationNotice}
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeIndex === total - 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRestart}
              className="px-3.5 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Restart & Shuffle
            </button>
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
            >
              Submit Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
