// Mail: messages from HR, the Service Desk and your manager, built from your real game state.
import { useState } from 'react';
import { useGame, reviewStatus } from '../../game/store';
import { getCareer } from '../../game/data/careers';
import { getCompany } from '../../game/data/companies';
import { monthlySalary } from '../../game/systems/payroll';
import { formatClock, formatRupees } from '../../game/format';
import { CONFIG } from '../../game/config';

export default function MailApp() {
  const s = useGame((st) => st);
  const [open, setOpen] = useState(0);
  const career = getCareer(s.careerId);
  const company = getCompany(s.companyId);
  const review = reviewStatus(s);
  const slip = s.salaryHistory[0];

  const mails = [
    {
      from: 'Service Desk',
      subject: `Your queue for day ${s.day}`,
      body: s.tickets.length ? s.tickets.map((t) => `• [${t.priority}] ${t.title} (due ${formatClock(t.due)}, ${t.status})`) : ['No tickets yet. They arrive when you clock in.'],
    },
    {
      from: 'Ananya Iyer',
      subject: review.eligible ? 'Come and see me about your review' : 'Your path to the next designation',
      body: review.eligible ? ['Your numbers look great. Drop by my cabin for your performance review.'] : ['Here is what stands between you and the next step:', ...review.reasons.map((r) => `• ${r}`)],
    },
    ...(slip ? [{ from: 'Payroll', subject: `Salary credited: ${formatRupees(slip.net)}`, body: [`Gross ${formatRupees(slip.gross)}, bonus ${formatRupees(slip.bonus)}, overtime ${formatRupees(slip.overtime)}.`, `Deductions: PF ${formatRupees(slip.pf)}, tax ${formatRupees(slip.tax)}, late fines ${formatRupees(slip.lateFine)}.`, 'The full slip is on the Career Board in the lobby.'] }] : []),
    {
      from: 'Priya Shah (HR)',
      subject: `Welcome to ${company ? company.name : 'the team'}`,
      body: [`Hi ${s.profile.name || 'there'}, welcome aboard as ${career ? career.designations[0] : 'our new colleague'}.`, `Your monthly package is ${formatRupees(monthlySalary(s))}. Salary is credited every ${CONFIG.PAY_PERIOD_DAYS} game days.`, 'Office hours are 9:00 AM to 5:30 PM. Please use the biometric stand when you arrive and when you leave.', 'Stand-up is at 9:30 in the meeting room. Lunch is 12:30 to 1:30 in the cafeteria.'],
    },
  ];
  const mail = mails[Math.min(open, mails.length - 1)];

  return (
    <div className="flex h-full gap-4 text-sm">
      <div className="w-[40%] space-y-1.5 overflow-y-auto">
        <p className="mb-2 text-xs uppercase tracking-widest text-white/45">Inbox</p>
        {mails.map((m, i) => (
          <button key={m.subject} type="button" onClick={() => setOpen(i)} className={`w-full rounded-lg border px-3 py-2 text-left ${i === open ? 'border-sky-400/70 bg-sky-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
            <p className="text-[11px] text-white/55">{m.from}</p>
            <p className="truncate text-[13px] font-medium">{m.subject}</p>
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="text-base font-semibold">{mail.subject}</p>
        <p className="mb-3 text-xs text-white/50">From: {mail.from}</p>
        <div className="space-y-2 text-white/85">
          {mail.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
