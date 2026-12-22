// Step 3: choose one of the four starting IT roles, then attend the interview.
import { useState } from 'react';
import * as Icons from 'lucide-react';
import { CAREERS } from '../../game/data/careers';
import { getCompany } from '../../game/data/companies';
import { useGame, setDraft, setScreen, startQuiz } from '../../game/store';
import { formatRupees } from '../../game/format';
import { ScreenShell, Button } from './primitives';

export default function CareerSelect() {
  const draft = useGame((s) => s.draft);
  const company = getCompany(draft.companyId);
  const [picked, setPicked] = useState(draft.careerId);
  const career = CAREERS.find((c) => c.id === picked) || null;
  const mult = company ? company.salaryMultiplier : 1;
  const round = (n) => Math.round((n * mult) / 100) * 100;

  const start = () => {
    if (!career || !company) return;
    setDraft({ careerId: career.id });
    startQuiz('hire');
  };

  return (
    <ScreenShell
      title="Pick your career path"
      subtitle={company ? `Roles open at ${company.name}. Each role has its own daily tickets, tools and career ladder.` : 'Choose a company first.'}
      step={3}
      total={4}
      onBack={() => setScreen('company')}
      footer={
        <Button disabled={!career} onClick={start}>
          Attend the interview
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          {CAREERS.map((c) => {
            const Icon = Icons[c.icon] || Icons.Briefcase;
            const open = company ? company.vacancies[c.id] || 0 : 0;
            const active = picked === c.id;
            return (
              <button
                key={c.id}
                type="button"
                disabled={!open}
                onClick={() => {
                  setPicked(c.id);
                  setDraft({ careerId: c.id });
                }}
                className={`career-card ${active ? 'career-card-active' : ''} ${!open ? 'opacity-40' : ''}`}
                style={{ '--accent': c.color }}
              >
                <div className="icon-box" style={{ color: c.color }}>
                  <Icon size={20} />
                </div>
                <p className="mt-3 text-left text-base font-semibold">{c.title}</p>
                <p className="mt-1 text-left text-xs text-white/60">{c.description.slice(0, 96)}…</p>
                <p className="mt-3 text-left text-xs" style={{ color: c.color }}>
                  {open ? `${open} opening${open > 1 ? 's' : ''}` : 'No openings at this company'}
                </p>
              </button>
            );
          })}
        </div>

        <div className="glass rounded-2xl p-6">
          {career ? (
            <>
              <h2 className="text-xl font-bold" style={{ color: career.color }}>{career.title}</h2>
              <p className="mt-2 text-sm text-white/75">{career.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-widest text-white/50">Starting designation</p>
                  <p className="mt-1 font-medium">{career.designations[0]}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-white/50">Salary offer range</p>
                  <p className="mt-1 font-medium">{formatRupees(round(career.salaryRange[0]))} – {formatRupees(round(career.salaryRange[1]))}</p>
                  <p className="text-xs text-white/45">per month, decided by your interview</p>
                </div>
              </div>
              <h3 className="mt-5 text-sm font-semibold">Responsibilities</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/75">
                {career.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <h3 className="mt-5 text-sm font-semibold">Required skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {career.requiredSkills.map((sk) => (
                  <span key={sk} className="chip">{sk}</span>
                ))}
              </div>
              <h3 className="mt-5 text-sm font-semibold">A typical day</h3>
              <p className="mt-1 text-sm text-white/75">{career.dailyRoutine.join(' → ')}</p>
              <h3 className="mt-5 text-sm font-semibold">Career ladder</h3>
              <p className="mt-1 text-xs text-white/60">{career.designations.join(' → ')}</p>
            </>
          ) : (
            <div className="flex h-full min-h-[260px] items-center justify-center text-center text-white/55">
              <p>Select a role on the left to see its responsibilities, skills, salary range and career ladder.</p>
            </div>
          )}
        </div>
      </div>
    </ScreenShell>
  );
}
