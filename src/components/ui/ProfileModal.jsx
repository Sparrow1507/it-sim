// The career dashboard: profile, career path, tickets, salary slips, attendance and the job market.
import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserRound, CircleCheck, Circle } from 'lucide-react';
import { useGame, setUi, reviewStatus, applyJob, SKILL_KEYS } from '../../game/store';
import { getCareer, CAREERS } from '../../game/data/careers';
import { getCompany, COMPANIES } from '../../game/data/companies';
import { getSkillItem, getEquipmentItem, getCertItem, CERT_ITEMS } from '../../game/data/store-items';
import { monthlySalary, salaryAtLevel } from '../../game/systems/payroll';
import { CONFIG } from '../../game/config';
import { formatRupees, formatClock } from '../../game/format';
import CharacterPreview from '../3d/CharacterPreview';
import CompanyLogo from './CompanyLogo';
import { Modal, Bar, Button } from './primitives';

const TABS = [['overview', 'Overview'], ['path', 'Career path'], ['tickets', 'Tickets'], ['salary', 'Salary'], ['attendance', 'Attendance'], ['jobs', 'Job market']];

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl bg-white/5 p-3.5">
      <p className="text-[11px] uppercase tracking-widest text-white/50">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-white/50">{sub}</p>}
    </div>
  );
}

function Check({ ok, children }) {
  return (
    <p className={`flex items-center gap-2 text-sm ${ok ? 'text-emerald-200' : 'text-white/70'}`}>
      {ok ? <CircleCheck size={15} /> : <Circle size={15} className="text-white/35" />} {children}
    </p>
  );
}

export default function ProfileModal() {
  const [tab, setTab] = useState('overview');
  const s = useGame((st) => st);
  const career = getCareer(s.careerId) || CAREERS[0];
  const company = getCompany(s.companyId);
  const nextXp = CONFIG.XP_LEVELS[s.designationLevel + 1];
  const prevXp = CONFIG.XP_LEVELS[s.designationLevel] || 0;
  const progress = nextXp ? ((s.xp - prevXp) / (nextXp - prevXp)) * 100 : 100;
  const review = reviewStatus(s);
  const attendancePct = s.stats.daysTotal ? Math.round((s.stats.daysPresent / s.stats.daysTotal) * 100) : 100;

  return (
    <Modal title="Career Dashboard" subtitle={`${s.profile.name || 'Employee'} · ${career.designations[s.designationLevel]}`} icon={UserRound} onClose={() => setUi('none')} width="max-w-4xl">
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`tab-btn ${tab === id ? 'tab-btn-active' : ''}`}>
            {label}
          </button>
        ))}
      </div>

      <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'overview' && (
          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <div className="glass-soft p-3">
              <CharacterPreview look={s.profile.look} height={230} />
              <p className="text-center font-semibold">{s.profile.name || 'Employee'}</p>
              <p className="text-center text-xs text-white/55">{company ? company.name : ''}</p>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <Stat label="Bank balance" value={formatRupees(s.bank)} />
                <Stat label="Monthly salary" value={formatRupees(monthlySalary(s))} sub="before deductions" />
                <Stat label="Career level" value={`${s.designationLevel + 1} / 6`} sub={career.title} />
                <Stat label="Performance" value={Math.round(s.performance)} sub="out of 100" />
                <Stat label="Reputation" value={Math.round(s.reputation)} sub="out of 100" />
                <Stat label="Happiness" value={Math.round(s.happiness)} sub={`Energy ${Math.round(s.energy)}%`} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-white/65">
                  <span>Experience</span>
                  <span>{s.xp} XP{nextXp ? ` · next level at ${nextXp}` : ' · top level reached'}</span>
                </div>
                <Bar value={Math.max(0, Math.min(100, progress))} color="bg-amber-300" />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">Skills</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SKILL_KEYS.map((k) => (
                    <div key={k}>
                      <div className="mb-1 flex justify-between text-xs text-white/65">
                        <span>{getSkillItem(k).name}</span>
                        <span>{s.skills[k] || 0}/5</span>
                      </div>
                      <Bar value={s.skills[k] || 0} max={5} color="bg-cyan-300" />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">Equipment & certifications</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {Object.keys(s.equipment).map((k) => (
                    <span key={k} className={`chip ${s.equipment[k] ? 'chip-on' : ''}`}>{getEquipmentItem(k).name}{s.equipment[k] ? ' ✓' : ''}</span>
                  ))}
                  {CERT_ITEMS.map((c) => (
                    <span key={c.id} className={`chip ${s.certs.includes(c.id) ? 'chip-on' : ''}`}>{c.name}{s.certs.includes(c.id) ? ' ✓' : ''}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'path' && (
          <div className="grid gap-5 md:grid-cols-[1fr_300px]">
            <div className="space-y-2.5">
              {career.designations.map((d, i) => {
                const done = i < s.designationLevel;
                const current = i === s.designationLevel;
                return (
                  <div key={d} className={`flex items-center gap-4 rounded-xl border p-3.5 ${current ? 'border-pink-400/60 bg-pink-500/10' : 'border-white/10 bg-white/5'}`}>
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-emerald-400 text-slate-900' : current ? 'bg-pink-400 text-slate-900' : 'bg-white/15 text-white/60'}`}>{i + 1}</div>
                    <div className="flex-1">
                      <p className="font-medium">{d}</p>
                      <p className="text-xs text-white/55">{CONFIG.XP_LEVELS[i]} XP · {CONFIG.TICKETS_FOR_LEVEL[i]} tickets · about {formatRupees(salaryAtLevel(s, i))}/month</p>
                    </div>
                    {current && <span className="chip chip-on">Current</span>}
                  </div>
                );
              })}
            </div>
            <div className="glass-soft h-fit p-4">
              <p className="text-sm font-semibold">Next promotion checklist</p>
              {s.designationLevel >= 5 ? (
                <p className="mt-2 text-sm text-white/70">You have reached the top of this track. Congratulations!</p>
              ) : (
                <div className="mt-3 space-y-2">
                  <Check ok={s.xp >= review.xpNeed}>{review.xpNeed} XP (you have {s.xp})</Check>
                  <Check ok={s.performance >= review.perfNeed}>Performance {review.perfNeed}+ (now {Math.round(s.performance)})</Check>
                  <Check ok={s.stats.ticketsClosed >= review.ticketsNeed}>{review.ticketsNeed} tickets closed (done {s.stats.ticketsClosed})</Check>
                  <Check ok={attendancePct >= 75}>Attendance 75%+ (now {attendancePct}%)</Check>
                  {review.certNeed > 0 && <Check ok={s.certs.length >= review.certNeed}>{review.certNeed} certification{review.certNeed > 1 ? 's' : ''} (you have {s.certs.length})</Check>}
                  <p className="pt-2 text-xs text-white/55">{review.eligible ? 'You qualify! Ask Ananya Iyer for your performance review.' : 'Meet every point, then ask Ananya Iyer for a review.'}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'tickets' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Closed (total)" value={s.stats.ticketsClosed} />
              <Stat label="On time" value={s.stats.onTime} />
              <Stat label="Late or missed" value={s.stats.lateOrMissed} />
              <Stat label="Closed today" value={s.dayStats.tasksDone} sub={`earned ${formatRupees(s.dayStats.earned)}`} />
            </div>
            <p className="text-sm text-white/65">A new queue arrives every morning. Tickets you do not close by the end of the day are lost and reduce your performance.</p>
            {s.tickets.length === 0 && <p className="rounded-xl bg-white/5 p-4 text-sm text-white/55">No tickets in today's queue yet.</p>}
            {s.tickets.map((t) => (
              <div key={t.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="flex-1">
                  <p className="font-medium">{t.title}</p>
                  <p className="text-xs text-white/55">{t.priority} · due {formatClock(t.due)} · {formatRupees(t.reward)} · {t.xp} XP</p>
                </div>
                <span className={`chip ${t.status === 'done' ? 'chip-on' : ''}`}>{t.status === 'done' ? 'Closed' : t.status === 'missed' ? 'Missed' : 'Open'}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'salary' && (
          <div className="space-y-4">
            <p className="text-sm text-white/65">
              Salary is credited every {CONFIG.PAY_PERIOD_DAYS} game days for the days you were present. Provident fund, tax and late fines are deducted; overtime and a performance bonus (70+) are added. Rent and food leave your bank each cycle.
            </p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Monthly salary" value={formatRupees(monthlySalary(s))} />
              <Stat label="Next pay in" value={`${CONFIG.PAY_PERIOD_DAYS - s.periodDays} day${CONFIG.PAY_PERIOD_DAYS - s.periodDays === 1 ? '' : 's'}`} />
              <Stat label="Overtime banked" value={`${(s.overtimeMinPeriod / 60).toFixed(1)} h`} />
              <Stat label="Rent + food" value={formatRupees(CONFIG.RENT_PER_PERIOD + CONFIG.FOOD_PER_PERIOD)} sub="per cycle" />
            </div>
            {s.salaryHistory.length === 0 && <p className="rounded-xl bg-white/5 p-4 text-sm text-white/55">No salary slips yet. Your first salary arrives at the end of day {CONFIG.PAY_PERIOD_DAYS}.</p>}
            {s.salaryHistory.map((slip) => (
              <div key={slip.cycle} className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                <div className="mb-2 flex justify-between font-semibold">
                  <span>Salary slip · cycle {slip.cycle} (day {slip.creditedDay})</span>
                  <span className="text-emerald-300">Net {formatRupees(slip.net)}</span>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-white/75 md:grid-cols-3">
                  <span>Days present: {slip.present}/{CONFIG.PAY_PERIOD_DAYS}</span>
                  <span>Gross: {formatRupees(slip.gross)}</span>
                  <span>Bonus: +{formatRupees(slip.bonus)}</span>
                  <span>Overtime ({slip.overtimeHours} h): +{formatRupees(slip.overtime)}</span>
                  <span>PF (12% of basic): −{formatRupees(slip.pf)}</span>
                  <span>Professional tax: −{formatRupees(slip.tax)}</span>
                  <span>Late fines: −{formatRupees(slip.lateFine)}</span>
                  <span>Rent: −{formatRupees(slip.rent)}</span>
                  <span>Food: −{formatRupees(slip.food)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'attendance' && (
          <div className="space-y-2">
            <div className="mb-3 grid grid-cols-3 gap-3">
              <Stat label="Days present" value={s.stats.daysPresent} />
              <Stat label="Days total" value={s.stats.daysTotal} />
              <Stat label="Attendance" value={`${attendancePct}%`} />
            </div>
            {s.attendance.length === 0 && <p className="rounded-xl bg-white/5 p-4 text-sm text-white/55">No attendance records yet. They appear at the end of each day.</p>}
            {s.attendance.map((a) => (
              <div key={a.day} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
                <span className="font-medium">Day {a.day}</span>
                <span className={a.present ? 'text-emerald-300' : 'text-rose-300'}>{a.present ? 'Present' : 'Absent'}</span>
                <span className="text-white/65">{a.inMin !== null ? `In ${formatClock(a.inMin)}` : '—'}</span>
                <span className="text-white/65">{a.outMin !== null ? `Out ${formatClock(a.outMin)}` : '—'}</span>
                <span className="w-12 text-right">{a.late ? <span className="chip">Late</span> : ''}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="space-y-3">
            <p className="text-sm text-white/65">
              After your first promotion you can interview at other companies. Pass (3 of 4 answers) and you move there with a {Math.round(CONFIG.JOB_SWITCH_HIKE * 100)}% hike on your base pay.
              {s.day < s.jobCooldownDay ? ` You can apply again on day ${s.jobCooldownDay}.` : ''}
            </p>
            {COMPANIES.map((c) => {
              const here = c.id === s.companyId;
              const open = c.vacancies[s.careerId] || 0;
              const can = !here && open > 0 && s.designationLevel >= 1 && s.day >= s.jobCooldownDay;
              return (
                <div key={c.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <CompanyLogo company={c} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-white/55">{c.culture}</p>
                    <p className="text-xs text-white/55">{open ? `${open} opening${open > 1 ? 's' : ''} for ${career.title}` : `No ${career.title} openings`}</p>
                  </div>
                  {here ? (
                    <span className="chip chip-on">Your employer</span>
                  ) : (
                    <Button small disabled={!can} onClick={() => applyJob(c.id)}>
                      {s.designationLevel < 1 ? 'Needs experience' : open ? 'Apply & interview' : 'No openings'}
                    </Button>
                  )}
                </div>
              );
            })}
            {s.certs.length > 0 && <p className="text-xs text-white/50">Certifications held: {s.certs.map((id) => getCertItem(id).name).join(', ')}</p>}
          </div>
        )}
      </motion.div>
    </Modal>
  );
}
