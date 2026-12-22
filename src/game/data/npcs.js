// Named characters in the office, their movement, and what they say.
// mode:
//   'patrol' -> walks the route forever, pausing at each stop
//   'sit'    -> sits at a seat and works; may walk to lunch (see "lunch")
//   'stand'  -> stands at a post (receptionist, barista)
import { getWorkstation, seatFor, WORKSTATIONS, AMBIENT_DESKS } from './layout';
import { getCareer } from './careers';
import { getCompany } from './companies';
import { formatRupees } from '../format';
import { CONFIG } from '../config';
import { monthlySalary } from '../systems/payroll';
import { reviewStatus, activeTicket } from '../store';

const L = (text, speaker) => ({ speaker, text });
const HALF = Math.PI / 2;

export const NPCS = [
  {
    id: 'kavya', name: 'Kavya Nair', role: 'Receptionist', scale: 0.97,
    look: { skin: '#8d5524', hair: '#120c0a', hairStyle: 'bun', top: 'blazer', topColor: '#6d28d9', bottomColor: '#1f2937' },
    mode: 'stand', pos: { x: 0, z: 7.55 }, rot: 0, anims: ['deskStand', 'idle', 'deskStand', 'phone'],
  },
  {
    id: 'farhan', name: 'Farhan Ali', role: 'Cafeteria Barista', scale: 1.0,
    look: { skin: '#c68a5c', hair: '#1b1412', hairStyle: 'short', top: 'polo', topColor: '#14532d', bottomColor: '#1c1917' },
    mode: 'stand', pos: { x: 14.5, z: 13.85 }, rot: Math.PI, anims: ['wipe', 'idle', 'wipe'],
  },
  {
    id: 'ananya', name: 'Ananya Iyer', role: 'Team Manager', scale: 0.98,
    look: { skin: '#c68a5c', hair: '#1b1412', hairStyle: 'long', top: 'blazer', topColor: '#1e293b', bottomColor: '#111827' },
    mode: 'sit', seat: { x: -15.5, z: -12.2, rot: 0 },
  },
  {
    id: 'arjun', name: 'Arjun Mehta', role: 'Senior Engineer', scale: 1.03,
    look: { skin: '#c68a5c', hair: '#1b1412', hairStyle: 'short', top: 'hoodie', topColor: '#334155', bottomColor: '#111827' },
    mode: 'sit', seat: seatFor(getWorkstation('A0-1')),
    lunch: {
      from: 12 * 60 + 30, to: 13 * 60 + 15, anim: 'eat',
      path: [{ x: -3.6, z: -2.1 }, { x: -3.6, z: 1.2 }, { x: 11.0, z: 1.2 }, { x: 13.1, z: 2.0 }, { x: 13.1, z: 4.8 }, { x: 13.7, z: 8.7 }],
      seat: { x: 14.6, z: 9.6, rot: HALF },
    },
  },
  {
    id: 'meera', name: 'Meera Joseph', role: 'Business Analyst', scale: 0.96,
    look: { skin: '#e0ac69', hair: '#2b1b17', hairStyle: 'side', top: 'shirt', topColor: '#ea580c', bottomColor: '#1f2937' },
    mode: 'sit', seat: seatFor(getWorkstation('A1-2')),
    lunch: {
      from: 12 * 60 + 15, to: 13 * 60 + 5, anim: 'eat',
      path: [{ x: -1.8, z: -6.1 }, { x: 4.0, z: -6.1 }, { x: 4.0, z: 1.2 }, { x: 11.0, z: 1.2 }, { x: 13.1, z: 2.0 }, { x: 13.1, z: 4.8 }, { x: 13.4, z: 8.7 }],
      seat: { x: 12.8, z: 9.6, rot: -HALF },
    },
  },
  {
    id: 'rohan', name: 'Rohan Das', role: 'Junior Engineer', scale: 1.0,
    look: { skin: '#f1c7a5', hair: '#3b2a20', hairStyle: 'side', top: 'polo', topColor: '#16a34a', bottomColor: '#1e3a8a' },
    mode: 'patrol',
    route: [
      { x: -9, z: 1.2, pause: 2, anim: 'phone' },
      { x: 7.5, z: 1.2 },
      { x: 13.1, z: 1.9 },
      { x: 13.1, z: 4.7 },
      { x: 13.7, z: 8.0 },
      { x: 13.7, z: 11.8, pause: 3.5, anim: 'talk', face: 0 },
      { x: 13.7, z: 8.0, pause: 6, anim: 'drink' },
      { x: 13.1, z: 4.7 },
      { x: 13.1, z: 1.9 },
      { x: 7.5, z: 1.2, pause: 1.5, anim: 'idle' },
    ],
  },
  {
    id: 'vikram', name: 'Vikram Rao', role: 'Technical Lead', scale: 1.05,
    look: { skin: '#8d5524', hair: '#0f0a08', hairStyle: 'short', top: 'shirt', topColor: '#0369a1', bottomColor: '#0f172a' },
    mode: 'patrol',
    route: [
      { x: -9, z: -1.4, pause: 3, anim: 'talk' },
      { x: -11.5, z: 2.6 },
      { x: -11.5, z: 8.1 },
      { x: -16.0, z: 8.1, pause: 6, anim: 'tablet', face: -HALF },
      { x: -11.5, z: 8.1 },
      { x: -11.5, z: 2.6 },
    ],
  },
  {
    id: 'neha', name: 'Neha Kapoor', role: 'Project Manager', scale: 0.97,
    look: { skin: '#e0ac69', hair: '#6b4423', hairStyle: 'long', top: 'blazer', topColor: '#9d174d', bottomColor: '#1f2937' },
    mode: 'patrol',
    route: [
      { x: 13.6, z: -8.3 },
      { x: 18.4, z: -8.3, pause: 4, anim: 'tablet' },
      { x: 18.4, z: -13.4, pause: 3, anim: 'phone' },
      { x: 13.6, z: -13.4, pause: 2.5, anim: 'talk', face: HALF },
    ],
  },
  {
    id: 'priya', name: 'Priya Shah', role: 'HR Executive', scale: 0.95,
    look: { skin: '#f1c7a5', hair: '#120c0a', hairStyle: 'long', top: 'blazer', topColor: '#0f766e', bottomColor: '#1f2937' },
    mode: 'sit', seatH: 0.42, seat: { x: -8.3, z: 12.6, rot: -HALF }, anims: ['tablet', 'tablet', 'phone', 'think'],
  },
];

export function getNpc(id) {
  return NPCS.find((n) => n.id === id) || null;
}

// Background coworkers: they sit at desks and work. They do not talk.
const AMBIENT_LOOKS = [
  { skin: '#f1c7a5', hair: '#2b1b17', hairStyle: 'short', top: 'shirt', topColor: '#64748b', bottomColor: '#1f2937' },
  { skin: '#8d5524', hair: '#120c0a', hairStyle: 'side', top: 'polo', topColor: '#7c3aed', bottomColor: '#111827' },
  { skin: '#c68a5c', hair: '#1b1412', hairStyle: 'long', top: 'blazer', topColor: '#475569', bottomColor: '#0f172a' },
  { skin: '#e0ac69', hair: '#6b4423', hairStyle: 'bun', top: 'shirt', topColor: '#0891b2', bottomColor: '#1e293b' },
  { skin: '#c68a5c', hair: '#0f0a08', hairStyle: 'short', top: 'hoodie', topColor: '#b45309', bottomColor: '#1f2937' },
  { skin: '#f1c7a5', hair: '#6b4423', hairStyle: 'long', top: 'shirt', topColor: '#be185d', bottomColor: '#111827' },
];
export const AMBIENT_NPCS = WORKSTATIONS.filter((w) => AMBIENT_DESKS.includes(w.id)).map((w, i) => ({
  id: `amb-${w.id}`,
  mode: 'sit',
  seat: seatFor(w),
  look: AMBIENT_LOOKS[i % AMBIENT_LOOKS.length],
  scale: 0.95 + ((i * 37) % 10) / 100,
}));

// Returns what a person says when the player presses E.
export function getDialogue(id, s) {
  const npc = getNpc(id);
  if (!npc) return null;
  const company = getCompany(s.companyId);
  const career = getCareer(s.careerId);
  const cname = company ? company.name : 'the company';
  const title = career ? career.title : 'your role';
  const open = s.tickets.filter((t) => t.status === 'open').length;
  const base = { speaker: npc.name, npcId: id };

  switch (id) {
    case 'kavya':
      return {
        ...base,
        action: 'receptionVisit',
        lines: [
          L(`Welcome to ${cname}! I'm Kavya, from reception.`),
          s.clockedIn
            ? L('You are clocked in. Your manager, Ananya Iyer, sits in the glass cabin at the far left corner of the floor.')
            : L('Please scan your fingerprint at the biometric stand near the entrance to start your shift. Office hours begin at 9:00 AM.'),
          L('The cafeteria is on the right, the restroom on the left past the lounge. Walk out of the front door when you want to go home.'),
        ],
      };

    case 'ananya': {
      if (!s.flags.metManager) {
        return {
          ...base,
          action: 'assign',
          lines: [
            L(`Hi, I'm Ananya, team manager for the ${title} team at ${cname}. Welcome aboard!`),
            L('We move fast, but we never skip checks. Verify before you change anything, and write down every step you take.'),
            L('Your desk is in the first row, marked with a glowing ring. New tickets arrive every morning in the Service Desk app. Work the urgent ones first.'),
          ],
        };
      }
      const st = reviewStatus(s);
      if (st.eligible) {
        return {
          ...base,
          action: 'review',
          lines: [L('Let us do your performance review.'), L(`Your numbers are strong. You have earned the next step: ${career.designations[st.nextLevel]}. Congratulations!`)],
        };
      }
      return {
        ...base,
        lines: [
          L(open ? `You have ${open} open ticket${open > 1 ? 's' : ''} today. Watch the due times. A late fix still counts, but on-time fixes build your record.` : 'Your queue is clear for today. Nice work. Fresh tickets arrive tomorrow morning.'),
          L(`Performance review: ${st.reasons.join(' ')}`),
        ],
      };
    }

    case 'arjun': {
      const t = activeTicket(s);
      if (t) {
        return {
          ...base,
          lines: [L(`Stuck on "${t.title}"? Here is how I would approach it.`), ...t.steps.map((step, i) => L(`Step ${i + 1}: ${step}`)), L('Take it one step at a time, and read what the tool tells you after each one.')],
        };
      }
      const tips = [
        'When something breaks, check the basics first: cable, link light, IP address, then the service.',
        'Write a short note on every ticket. Future you will thank present you.',
        'Escalate early when a fix needs access you do not have. That is a skill, not a failure.',
      ];
      return { ...base, lines: [L(tips[s.day % tips.length]), L('Open a ticket in the Service Desk and come back if you want a hint. I am happy to help.')] };
    }

    case 'rohan':
      return {
        ...base,
        lines: [L('Hey! First week tip: always ask the user what changed before the problem started.'), L('I am on a coffee run. The filter coffee at the counter is worth every rupee.')],
      };

    case 'vikram':
      return {
        ...base,
        lines: [L('The server room is for authorized staff. Nothing changes in production without a change request.'), L('Monitoring alerts are a gift. Investigate them early, before users complain.')],
      };

    case 'neha':
      return {
        ...base,
        lines: [L('Deadlines here are real, but so is quality. A late ticket is better than a wrong fix that breaks something else.'), L('Our stand-up is at 9:30 in this room. Join it to share progress and hear what others are doing.')],
      };

    case 'priya':
      return {
        ...base,
        lines: [
          L(`Your current package is about ${formatRupees(monthlySalary(s))} per month, before deductions.`),
          L(`Salary is credited every ${CONFIG.PAY_PERIOD_DAYS} game days. Provident fund and professional tax are deducted. Absences and late arrivals reduce pay, overtime after 5:30 PM adds to it.`),
          L('Certifications raise your salary by 4% each, and you need them for senior roles. The Career Board on the wall behind me also lists openings at other companies.'),
        ],
      };

    case 'farhan':
      return { ...base, action: 'openCafe', lines: [L('Good to see you! What can I get you today?')] };

    default:
      return null;
  }
}

export function meetingLines(s) {
  const inTime = s.minutes >= 9 * 60 + 15 && s.minutes <= 10 * 60 + 15;
  if (!inTime) {
    return { speaker: 'Meeting Room', lines: [L('The room is quiet. The team stand-up runs from 9:30 to 10:00 every morning.')] };
  }
  return {
    speaker: 'Team Stand-up',
    npcId: 'neha',
    action: 'standup',
    lines: [
      L('Morning, team. Quick round: what did you finish, and what is blocking you?', 'Neha Kapoor'),
      L('Server patches are scheduled for tonight. Please avoid heavy changes on FILE-SRV01.', 'Vikram Rao'),
      L('You share your ticket plan for the day. Short and clear.', 'You'),
      L("Thanks, everyone. Let's keep the SLA board green.", 'Neha Kapoor'),
    ],
  };
}

export function serverLines() {
  return {
    speaker: 'Server Room',
    lines: [L('The hum is loud and the air is cold. Green lights mean healthy; amber means a service needs attention.'), L('You do not touch hardware here without a change request. Vikram watches every rack remotely.')],
  };
}
