// Works out what the player should do next, and where it is (for the HUD, minimap and 3D marker).
import { CONFIG, SCHEDULE } from '../config';
import { DESK_POSE } from '../data/layout';
import { reviewStatus } from '../store';

const P = {
  bio: { x: 2.6, z: 11.8 },
  manager: { x: -13.4, z: -10.3 },
  desk: { x: DESK_POSE.x, z: DESK_POSE.z + 0.9 },
  cafe: { x: 14.5, z: 12.2 },
  meeting: { x: 16, z: -9.0 },
  exit: { x: 0, z: 20.6 },
};

export function objectiveFor(s) {
  const open = s.tickets.filter((t) => t.status === 'open').length;
  if (s.todayRecord.outMin !== null) return { text: 'Shift complete. Walk out of the front door to go home.', ...P.exit };
  if (!s.todayRecord.present) return { text: 'Clock in at the biometric stand just inside the entrance.', ...P.bio };
  if (!s.flags.metManager) return { text: 'Meet your manager, Ananya Iyer, in the glass cabin (far left corner).', ...P.manager };
  if (s.energy < 20) return { text: 'You are exhausted. Eat or drink something at the cafeteria.', ...P.cafe };
  if (s.flags.standupDay !== s.day && s.minutes >= 9 * 60 + 25 && s.minutes <= 10 * 60 + 5) return { text: 'Stand-up is on now in the meeting room (optional, gives XP).', ...P.meeting };
  if (open > 0) return { text: `Sit at your workstation and resolve tickets (${open} open).`, ...P.desk };
  if (reviewStatus(s).eligible) return { text: 'You qualify for a promotion! Ask Ananya for your review.', ...P.manager };
  if (s.minutes >= CONFIG.SHIFT_END_MIN) return { text: 'Shift over. Clock out at the biometric stand.', ...P.bio };
  return { text: 'Queue clear. Take a break, visit the store, or clock out after 5:30 PM.', ...P.cafe };
}

export function scheduleNow(minutes) {
  const i = SCHEDULE.findIndex((b) => minutes >= b.from && minutes < b.to);
  const idx = i < 0 ? SCHEDULE.length - 1 : i;
  return { now: SCHEDULE[idx], next: SCHEDULE[idx + 1] || null };
}
