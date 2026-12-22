// One quiz component used for job interviews, certification exams and job-switch interviews.
import { CircleCheck, CircleX, Award } from 'lucide-react';
import { useGame, answerQuiz, nextQuiz, closeQuiz, acceptOffer } from '../../game/store';
import { formatRupees } from '../../game/format';
import { Button, Modal } from './primitives';

export function QuizBody() {
  const quiz = useGame((s) => s.quiz);
  if (!quiz) return null;

  if (quiz.done) {
    return (
      <div className="text-center">
        <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${quiz.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
          {quiz.passed ? <Award size={30} /> : <CircleX size={30} />}
        </div>
        <p className="mt-4 text-lg font-semibold">{quiz.kind === 'hire' ? 'You are hired!' : quiz.passed ? 'Passed' : 'Not this time'}</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/75">{quiz.summary}</p>
        {quiz.kind === 'hire' && (
          <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
            <p className="text-xs uppercase tracking-widest text-emerald-200/80">Offer letter</p>
            <p className="mt-1 text-2xl font-bold text-emerald-200">{formatRupees(quiz.offer)} / month</p>
            <p className="text-xs text-white/55">Starting salary, before deductions</p>
          </div>
        )}
        <div className="mt-6 flex justify-center">
          {quiz.kind === 'hire' ? <Button onClick={acceptOffer}>Accept offer and start day 1</Button> : <Button onClick={closeQuiz}>Continue</Button>}
        </div>
      </div>
    );
  }

  const q = quiz.questions[quiz.index];
  const answered = quiz.picked !== null;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-white/55">
        <span>Question {quiz.index + 1} of {quiz.questions.length}</span>
        <span>{quiz.correct} correct so far</span>
      </div>
      <p className="text-base font-medium">{q.prompt}</p>
      <div className="mt-4 grid gap-2">
        {q.options.map((opt, i) => {
          let cls = 'option-btn';
          if (answered && i === q.answer) cls += ' option-right';
          else if (answered && i === quiz.picked) cls += ' option-wrong';
          return (
            <button key={opt} type="button" disabled={answered} className={cls} onClick={() => answerQuiz(i)}>
              {opt}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-4">
          <p className={`flex items-start gap-2 rounded-lg p-3 text-sm ${quiz.picked === q.answer ? 'bg-emerald-500/15 text-emerald-100' : 'bg-rose-500/15 text-rose-100'}`}>
            {quiz.picked === q.answer ? <CircleCheck size={16} className="mt-0.5 shrink-0" /> : <CircleX size={16} className="mt-0.5 shrink-0" />}
            <span>{q.explain}</span>
          </p>
          <div className="mt-4 flex justify-end">
            <Button onClick={nextQuiz}>{quiz.index < quiz.questions.length - 1 ? 'Next question' : 'See result'}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

// In-game version (certification exam or job-switch interview).
export default function QuizModal() {
  const quiz = useGame((s) => s.quiz);
  if (!quiz) return null;
  return (
    <Modal title={quiz.title} subtitle={quiz.subtitle} icon={Award} width="max-w-2xl">
      <QuizBody />
    </Modal>
  );
}
