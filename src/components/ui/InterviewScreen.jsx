// Step 4 of a new game: a short job interview. Better answers earn a better starting salary.
import { useGame, setState } from '../../game/store';
import { ScreenShell } from './primitives';
import { QuizBody } from './QuizPanel';

export default function InterviewScreen() {
  const quiz = useGame((s) => s.quiz);
  return (
    <ScreenShell
      title={quiz ? quiz.title : 'Interview'}
      subtitle={quiz ? `${quiz.subtitle}. Two HR questions and two role questions. There is no failing, but your answers decide your offer.` : ''}
      step={4}
      total={4}
      onBack={() => setState({ screen: 'career', quiz: null })}
    >
      <div className="glass mx-auto max-w-2xl rounded-2xl p-6">
        <QuizBody />
      </div>
    </ScreenShell>
  );
}
