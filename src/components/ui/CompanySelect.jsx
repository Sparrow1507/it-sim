// Step 2: explore the four fictional companies and their open vacancies.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Star, Users, Sparkles, Briefcase } from 'lucide-react';
import { COMPANIES } from '../../game/data/companies';
import { CAREERS, salaryForLevel } from '../../game/data/careers';
import { useGame, setDraft, setScreen } from '../../game/store';
import { formatRupees } from '../../game/format';
import CompanyLogo from './CompanyLogo';
import { ScreenShell, Button, Bar } from './primitives';

export default function CompanySelect() {
  const selectedId = useGame((s) => s.draft.companyId);
  const [hover, setHover] = useState(null);
  const shown = COMPANIES.find((c) => c.id === (hover || selectedId)) || COMPANIES[0];

  return (
    <ScreenShell
      title="Choose your company"
      subtitle="Each company is fictional, with its own culture, pay scale and open roles. Look around, then pick one."
      step={2}
      total={4}
      onBack={() => setScreen('character')}
      footer={
        <Button disabled={!selectedId} onClick={() => setScreen('career')}>
          Continue to career roles
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {COMPANIES.map((c, i) => {
            const active = selectedId === c.id;
            return (
              <motion.button
                key={c.id}
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                onMouseEnter={() => setHover(c.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(c.id)}
                onClick={() => setDraft({ companyId: c.id, careerId: null })}
                className={`company-card ${active ? 'company-card-active' : ''}`}
                style={{ '--accent': c.accent }}
              >
                <CompanyLogo company={c} size={52} />
                <div className="flex-1 text-left">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs text-white/60">{c.tagline}</p>
                </div>
                <div className="text-right text-xs text-white/60">
                  <p>Reputation {c.reputation}</p>
                  <p>{Object.values(c.vacancies).reduce((a, b) => a + b, 0)} open roles</p>
                </div>
              </motion.button>
            );
          })}
        </div>

        <motion.div key={shown.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6" style={{ '--accent': shown.accent }}>
          <div className="flex items-center gap-4">
            <CompanyLogo company={shown} size={64} />
            <div>
              <h2 className="text-xl font-bold">{shown.name}</h2>
              <p className="text-sm text-white/60">{shown.tagline}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/75">{shown.description}</p>

          <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="mb-1 flex items-center gap-2 text-white/60"><Star size={14} /> Reputation</p>
              <Bar value={shown.reputation} color="bg-amber-300" />
            </div>
            <div>
              <p className="mb-1 flex items-center gap-2 text-white/60"><Users size={14} /> Work culture</p>
              <p className="text-white/85">{shown.culture}</p>
            </div>
            <div className="col-span-2">
              <p className="mb-1 flex items-center gap-2 text-white/60"><Building2 size={14} /> Office environment</p>
              <p className="text-white/85">{shown.officeStyle}</p>
            </div>
          </div>

          <h3 className="mb-2 mt-6 flex items-center gap-2 text-sm font-semibold"><Briefcase size={14} /> Open vacancies & starting pay</h3>
          <div className="space-y-2">
            {CAREERS.map((career) => {
              const open = shown.vacancies[career.id] || 0;
              const pay = salaryForLevel(career, shown, 0);
              return (
                <div key={career.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5 text-sm">
                  <span className="font-medium">{career.title}</span>
                  <span className={open ? 'text-emerald-300' : 'text-rose-300'}>
                    {open ? `${open} open` : 'No openings'}
                  </span>
                  <span className="text-white/70">~{formatRupees(pay)}/mo</span>
                </div>
              );
            })}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-white/50">
            <Sparkles size={12} /> Salary numbers are game estimates for balancing and are not real market data.
          </p>
          <div className="mt-5">
            <Button variant={selectedId === shown.id ? 'cyan' : 'primary'} onClick={() => setDraft({ companyId: shown.id, careerId: null })}>
              {selectedId === shown.id ? 'Selected' : `Choose ${shown.name.split(' ')[0]}`}
            </Button>
          </div>
        </motion.div>
      </div>
    </ScreenShell>
  );
}
