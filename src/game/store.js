// THE GAME BRAIN: one place that holds all progress and rules.
// React components read from it with useGame(), and change it by calling the functions below.
// Everything important is saved to the browser's LocalStorage.
import { useSyncExternalStore } from 'react';
import { CONFIG } from './config';
import { getCareer } from './data/careers';
import { getCompany } from './data/companies';
import { generateTickets, checkTicket, validateRecord } from './data/tasks';
import { getEquipmentItem, getFoodItem, getSkillItem, getCertItem } from './data/store-items';
import { EVENTS, getEvent } from './data/events';
import { pickQuestions, ROLE_BANKS } from './data/questions';
import { DEFAULT_LOOK } from './data/looks';
import { DEFAULT_MACHINE, executeCommand, networkProblem, passwordProblem } from './systems/terminal';
import { buildPayslip, monthlySalary } from './systems/payroll';
import { playSound, setAudioEnabled } from './systems/audio';
import { live } from './systems/live';
import { formatClock, formatRupees } from './format';

export const SKILL_KEYS = ['communication', 'problemSolving', 'technical', 'timeManagement', 'troubleshooting'];

// Only these keys are written to the save file.
const PERSIST_KEYS = [
  'profile', 'companyId', 'careerId', 'designationLevel', 'baseSalary',
  'bank', 'payCycles', 'presentInPeriod', 'lateInPeriod', 'periodDays', 'overtimeMinPeriod', 'salaryHistory',
  'xp', 'performance', 'reputation', 'happiness', 'energy',
  'skills', 'equipment', 'certs', 'tickets', 'assignedTaskId', 'machine', 'runtime', 'lastResult', 'stats',
  'day', 'minutes', 'clockedIn', 'todayRecord', 'attendance', 'dayStats', 'flags', 'eventsToday', 'jobCooldownDay',
  'hudVisible', 'audioOn', 'sensitivity', 'quality',
];

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const deep = (o) => JSON.parse(JSON.stringify(o));
const rnd = (n) => Math.floor(Math.random() * n);
const emptySkills = () => Object.fromEntries(SKILL_KEYS.map((k) => [k, 0]));
const todayEmpty = () => ({ present: false, inMin: null, outMin: null, late: false });
const freshDraft = () => ({ name: '', look: { ...DEFAULT_LOOK }, companyId: null, careerId: null });

function scheduleEvents(day) {
  const count = day === 1 ? 1 : 1 + rnd(2);
  const pool = [...EVENTS].sort(() => Math.random() - 0.5).slice(0, count);
  return pool.map((e) => ({ id: e.id, at: (day === 1 ? 11 * 60 + 30 : 10 * 60) + rnd(300), done: false }));
}

// Progress data. "prev" keeps the player's settings (audio, sensitivity) when resetting.
function baseState(prev = {}) {
  return {
    profile: { name: '', look: { ...DEFAULT_LOOK } },
    companyId: null,
    careerId: null,
    designationLevel: 0,
    baseSalary: 0,
    bank: CONFIG.START_BANK,
    payCycles: 0,
    presentInPeriod: 0,
    lateInPeriod: 0,
    periodDays: 0,
    overtimeMinPeriod: 0,
    salaryHistory: [],
    xp: 0,
    performance: 50,
    reputation: 50,
    happiness: 70,
    energy: 100,
    skills: emptySkills(),
    equipment: { laptop: false, monitor: false, keyboard: false, mouse: false, headset: false },
    certs: [],
    tickets: [],
    assignedTaskId: null,
    machine: deep(DEFAULT_MACHINE),
    runtime: null,
    lastResult: null,
    stats: { ticketsClosed: 0, onTime: 0, lateOrMissed: 0, daysPresent: 0, daysTotal: 0 },
    day: 1,
    minutes: CONFIG.DAY_START_MIN,
    clockedIn: false,
    todayRecord: todayEmpty(),
    attendance: [],
    dayStats: { tasksDone: 0, earned: 0 },
    flags: { metManager: false, metReception: false, standupDay: 0, ticketsDay: 0, waterAt: -999 },
    eventsToday: [],
    jobCooldownDay: 0,
    hudVisible: prev.hudVisible ?? true,
    audioOn: prev.audioOn ?? false,
    sensitivity: prev.sensitivity ?? 1,
    quality: prev.quality ?? 'medium',
    lastSaved: null,
  };
}

// Things that are NOT saved (current screen, open menus, notifications...).
function transientState() {
  return {
    screen: 'loading',
    // none | os | store | cafe | dialogue | bio | profile | pause | settings | dayend | controls | action | event | quiz | leave
    uiMode: 'none',
    paused: false,
    hasSave: false,
    draft: freshDraft(),
    nearby: null,
    notifications: [],
    spawnKey: 0,
    action: null,
    dialogue: null,
    dayRecap: null,
    storeTab: 'skills',
    quiz: null,
    activeEvent: null,
    locked: false,
    webgl: true,
  };
}

let state = { ...baseState(), ...transientState() };
const listeners = new Set();

export function getState() {
  return state;
}

export function setState(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// React hook: re-renders the component when the selected part of the state changes.
export function useGame(selector = (s) => s) {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export function activeTicket(s = state) {
  return s.tickets.find((t) => t.id === s.assignedTaskId) || null;
}

// ---------- Notifications ----------
let notifyCounter = 0;
export function notify(message, tone = 'info') {
  notifyCounter += 1;
  const id = notifyCounter;
  setState((s) => ({ notifications: [...s.notifications.slice(-3), { id, message, tone }] }));
  if (tone === 'success') playSound('success');
  else if (tone === 'warn' || tone === 'error') playSound('warn');
  else playSound('click');
}

export function dismissNotification(id) {
  setState((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) }));
}

// ---------- Save / Load / Reset ----------
function readSave() {
  try {
    return localStorage.getItem(CONFIG.SAVE_KEY);
  } catch (e) {
    return null;
  }
}

export function hasSaveData() {
  return !!readSave();
}

export function saveGame(silent = false) {
  try {
    const data = { version: 2, savedAt: Date.now() };
    PERSIST_KEYS.forEach((k) => {
      data[k] = state[k];
    });
    localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(data));
    setState({ hasSave: true, lastSaved: data.savedAt });
    if (!silent) notify('Game saved to this browser.', 'success');
    return true;
  } catch (e) {
    if (!silent) notify('Could not save. Browser storage may be blocked or full.', 'error');
    return false;
  }
}

export function loadGame() {
  const raw = readSave();
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    const base = baseState(state);
    const patch = {};
    PERSIST_KEYS.forEach((k) => {
      patch[k] = data[k] !== undefined && data[k] !== null ? data[k] : base[k];
    });
    patch.flags = { ...base.flags, ...patch.flags };
    patch.stats = { ...base.stats, ...patch.stats };
    setState({
      ...patch,
      screen: 'game',
      uiMode: 'none',
      paused: false,
      nearby: null,
      notifications: [],
      action: null,
      dialogue: null,
      dayRecap: null,
      quiz: null,
      activeEvent: null,
      spawnKey: state.spawnKey + 1,
      hasSave: true,
    });
    setAudioEnabled(state.audioOn);
    notify('Save loaded. Welcome back!', 'info');
    return true;
  } catch (e) {
    notify('The save file is damaged. Reset progress to start again.', 'error');
    return false;
  }
}

export function resetProgress() {
  try {
    localStorage.removeItem(CONFIG.SAVE_KEY);
  } catch (e) {
    // ignore
  }
  setState({ ...baseState(state), ...transientState(), screen: 'menu', webgl: state.webgl, hasSave: false });
}

export function startNewGame(draft, offer) {
  const career = getCareer(draft.careerId);
  const company = getCompany(draft.companyId);
  const fallback = career && company ? Math.round((((career.salaryRange[0] + career.salaryRange[1]) / 2) * company.salaryMultiplier) / 100) * 100 : 15000;
  setState({
    ...baseState(state),
    profile: { name: draft.name.trim(), look: { ...draft.look } },
    companyId: draft.companyId,
    careerId: draft.careerId,
    baseSalary: offer || fallback,
    eventsToday: scheduleEvents(1),
    draft,
    screen: 'game',
    uiMode: 'controls',
    paused: false,
    nearby: null,
    notifications: [],
    action: null,
    dialogue: null,
    quiz: null,
    activeEvent: null,
    spawnKey: state.spawnKey + 1,
    hasSave: true,
  });
  saveGame(true);
  notify(`Welcome to ${company ? company.name : 'your new company'}!`, 'success');
}

// ---------- Time, attendance and payroll ----------
// Called every half second by App.tsx.
export function tick(seconds) {
  const s = state;
  if (s.screen !== 'game' || s.paused) return;
  if (['pause', 'dayend', 'controls', 'settings', 'leave', 'quiz', 'event'].includes(s.uiMode)) return;
  const drainMult = s.clockedIn ? (s.equipment.keyboard ? 0.85 : 1) * (s.equipment.mouse ? 0.92 : 1) : 0.3;
  const energy = clamp(s.energy - CONFIG.ENERGY_DRAIN_PER_SEC * seconds * drainMult);
  const delta = seconds * CONFIG.GAME_MINUTES_PER_SECOND;
  const minutes = s.minutes + delta;
  const patch = { energy, minutes };
  if (s.clockedIn && minutes > CONFIG.SHIFT_END_MIN) patch.overtimeMinPeriod = s.overtimeMinPeriod + delta;
  if (minutes >= CONFIG.DAY_END_MIN) {
    setState({ ...patch, minutes: CONFIG.DAY_END_MIN });
    endDay();
    return;
  }
  const overdue = s.tickets.find((t) => t.status === 'open' && !t.late && minutes > t.due);
  if (overdue) patch.tickets = s.tickets.map((t) => (t.id === overdue.id ? { ...t, late: true } : t));
  setState(patch);
  if (overdue) notify(`SLA missed: "${overdue.title}" is now overdue.`, 'warn');
  if (energy < 15 && s.energy >= 15) notify('You are exhausted. Eat or drink something at the cafeteria.', 'warn');
  if (state.uiMode === 'none' && s.clockedIn && !s.action) {
    const ev = s.eventsToday.find((e) => !e.done && e.at <= minutes);
    if (ev) {
      playSound('ding');
      setState({ uiMode: 'event', activeEvent: ev.id });
    }
  }
}

function issueTickets() {
  const s = state;
  if (s.flags.ticketsDay === s.day) return;
  const tickets = generateTickets(s.careerId, s.day, s.designationLevel);
  setState({ tickets, assignedTaskId: null, runtime: null, machine: deep(DEFAULT_MACHINE), lastResult: null, flags: { ...s.flags, ticketsDay: s.day } });
  notify(`${tickets.length} new tickets arrived in your Service Desk queue.`, 'info');
}

export function clockIn() {
  const s = state;
  if (s.clockedIn) return notify('You are already clocked in.', 'info');
  if (s.todayRecord.outMin !== null) return notify("Today's shift is already complete. See you tomorrow!", 'warn');
  const late = s.minutes > CONFIG.LATE_AFTER_MIN;
  setState({
    clockedIn: true,
    todayRecord: { present: true, inMin: s.minutes, outMin: null, late },
    xp: s.xp + CONFIG.CLOCK_IN_XP,
    performance: late ? clamp(s.performance - 3) : s.performance,
  });
  notify(late ? `Clocked in at ${formatClock(s.minutes)}. Marked LATE (-3 performance).` : `Clocked in at ${formatClock(s.minutes)}. Have a productive day!`, late ? 'warn' : 'success');
  playSound('ding');
  if (state.flags.metManager) issueTickets();
  saveGame(true);
  return true;
}

export function clockOut() {
  const s = state;
  if (!s.clockedIn) return notify('You are not clocked in.', 'info');
  const early = s.minutes < CONFIG.SHIFT_END_MIN;
  setState({
    clockedIn: false,
    todayRecord: { ...s.todayRecord, outMin: s.minutes },
    performance: early ? clamp(s.performance - 2) : s.performance,
  });
  notify(early ? `Clocked out early at ${formatClock(s.minutes)} (-2 performance).` : `Clocked out at ${formatClock(s.minutes)}. Good work today.`, early ? 'warn' : 'success');
  saveGame(true);
  return true;
}

// Ends the day: attendance, missed tickets, and salary when a pay cycle finishes.
export function endDay() {
  const s = state;
  if (s.uiMode === 'dayend') return;
  const rec = s.clockedIn ? { ...s.todayRecord, outMin: s.minutes } : s.todayRecord;
  const missed = s.tickets.filter((t) => t.status === 'open');
  const periodDays = s.periodDays + 1;
  const presentInPeriod = s.presentInPeriod + (rec.present ? 1 : 0);
  const lateInPeriod = s.lateInPeriod + (rec.late ? 1 : 0);
  const perfLoss = missed.length * 3 + (rec.present ? 0 : 6);
  const patch = {
    clockedIn: false,
    todayRecord: rec,
    attendance: [{ day: s.day, ...rec }, ...s.attendance].slice(0, 60),
    xp: s.xp + (rec.present ? CONFIG.ATTENDANCE_XP : 0),
    performance: clamp(s.performance - perfLoss),
    tickets: s.tickets.map((t) => (t.status === 'open' ? { ...t, status: 'missed' } : t)),
    assignedTaskId: null,
    runtime: null,
    stats: {
      ...s.stats,
      lateOrMissed: s.stats.lateOrMissed + missed.length,
      daysPresent: s.stats.daysPresent + (rec.present ? 1 : 0),
      daysTotal: s.stats.daysTotal + 1,
    },
    periodDays,
    presentInPeriod,
    lateInPeriod,
    uiMode: 'dayend',
    action: null,
    dialogue: null,
    activeEvent: null,
  };
  let slip = null;
  if (periodDays >= CONFIG.PAY_PERIOD_DAYS) {
    slip = buildPayslip({ ...s, presentInPeriod, lateInPeriod });
    patch.bank = s.bank + slip.net - slip.rent - slip.food;
    patch.salaryHistory = [slip, ...s.salaryHistory].slice(0, 12);
    patch.payCycles = s.payCycles + 1;
    patch.periodDays = 0;
    patch.presentInPeriod = 0;
    patch.lateInPeriod = 0;
    patch.overtimeMinPeriod = 0;
  }
  patch.dayRecap = {
    day: s.day,
    present: rec.present,
    late: rec.late,
    inMin: rec.inMin,
    outMin: rec.outMin,
    tasksDone: s.dayStats.tasksDone,
    missed: missed.length,
    earned: s.dayStats.earned,
    slip,
  };
  setState(patch);
  if (slip) {
    notify(`Salary credited: ${formatRupees(slip.net)}. Rent and food (${formatRupees(slip.rent + slip.food)}) paid.`, 'success');
    playSound('coin');
  }
  saveGame(true);
}

export function beginNextDay() {
  const s = state;
  const day = s.day + 1;
  setState({
    day,
    minutes: CONFIG.DAY_START_MIN,
    todayRecord: todayEmpty(),
    dayStats: { tasksDone: 0, earned: 0 },
    tickets: [],
    assignedTaskId: null,
    runtime: null,
    lastResult: null,
    machine: deep(DEFAULT_MACHINE),
    eventsToday: scheduleEvents(day),
    energy: clamp(s.energy + CONFIG.ENERGY_DAY_RESTORE),
    uiMode: 'none',
    spawnKey: s.spawnKey + 1,
    dayRecap: null,
  });
  notify(`Day ${day} begins. Clock in at the biometric stand.`, 'info');
  saveGame(true);
}

// ---------- Short first-person animations (sit, drink, eat, wash) ----------
const ACTION_SECONDS = { sit: 1.1, drink: 3.6, eat: 4.0, wash: 5.8 };

export function startAction(type, data = {}) {
  live.actionT = 0;
  setState({ uiMode: 'action', action: { type, data, duration: ACTION_SECONDS[type] || 2 } });
}

export function finishAction() {
  const s = state;
  const a = s.action;
  if (!a) return;
  if (a.type === 'sit') {
    setState({ action: null, uiMode: 'os' });
    return;
  }
  const patch = { action: null, uiMode: 'none' };
  if (a.type === 'drink' || a.type === 'eat') {
    patch.energy = clamp(s.energy + (a.data.energy || 0));
    patch.happiness = clamp(s.happiness + (a.data.happy || 0));
    setState(patch);
    notify(`${a.data.name}: energy +${a.data.energy || 0}.`, 'success');
  } else if (a.type === 'wash') {
    patch.energy = clamp(s.energy + 8);
    patch.happiness = clamp(s.happiness + 4);
    patch.minutes = Math.min(CONFIG.DAY_END_MIN - 1, s.minutes + 5);
    setState(patch);
    notify('You feel refreshed. Energy +8, happiness +4.', 'success');
  } else {
    setState(patch);
  }
}

export function openWorkstation() {
  if (!state.clockedIn) return notify('Clock in at the biometric stand before using your workstation.', 'warn');
  startAction('sit');
  return true;
}

export function buyFood(id) {
  const s = state;
  const f = getFoodItem(id);
  if (!f) return;
  if (s.bank < f.price) return notify(`Not enough money for ${f.name}.`, 'warn');
  setState({ bank: s.bank - f.price });
  playSound('coin');
  startAction(f.kind === 'drink' ? 'drink' : 'eat', f);
}

export function drinkWater() {
  const s = state;
  if (s.minutes - s.flags.waterAt < 30 && s.minutes >= s.flags.waterAt) return notify('You just had water. Try again a little later.', 'info');
  setState({ flags: { ...s.flags, waterAt: s.minutes } });
  startAction('drink', { name: 'Water', energy: 4, happy: 0, color: '#9fd8ff' });
}

// ---------- Tickets ----------
export function selectTicket(id) {
  const s = state;
  if (s.assignedTaskId === id) return;
  // Save progress on the ticket you are leaving, then load the new one.
  const tickets = s.tickets.map((t) => (t.id === s.assignedTaskId ? { ...t, machine: s.machine, rt: s.runtime } : t));
  const next = tickets.find((t) => t.id === id);
  if (!next || next.status !== 'open') return;
  setState({
    tickets: tickets.map((t) => (t.id === id ? { ...t, started: true } : t)),
    assignedTaskId: id,
    machine: { ...deep(DEFAULT_MACHINE), ...deep(next.machine || {}) },
    runtime: deep(next.rt || { mistakes: 0 }),
    lastResult: null,
  });
  playSound('click');
}

export function addMistake(reason) {
  const s = state;
  if (!s.assignedTaskId || !s.runtime) return;
  setState({ runtime: { ...s.runtime, mistakes: (s.runtime.mistakes || 0) + 1 } });
  notify(`Mistake: ${reason}`, 'warn');
}

function completeTicket(t) {
  const s = state;
  const mistakes = (s.runtime && s.runtime.mistakes) || 0;
  const rating = mistakes === 0 ? 5 : mistakes <= 2 ? 4 : 3;
  const onTime = s.minutes <= t.due;
  const skillLevel = s.skills[t.skill] || 0;
  const tired = s.energy < 20;
  const moneyMult = (1 + 0.06 * skillLevel + (s.equipment.monitor ? 0.05 : 0)) * (onTime ? 1.1 : 0.7) * (rating === 3 ? 0.85 : 1);
  const xpMult = (1 + 0.06 * skillLevel + (s.equipment.laptop ? 0.1 : 0)) * (tired ? 0.8 : 1);
  const money = Math.round((t.reward * moneyMult) / 10) * 10;
  const xp = Math.round(t.xp * xpMult);
  const perfDelta = (rating === 5 ? 3 : rating === 4 ? 2 : 0) + (onTime ? 1 : -2);
  const result = { ticketId: t.id, title: t.title, rating, mistakes, money, xp, perfDelta, onTime, tired, explanation: t.explanation };
  setState({
    bank: s.bank + money,
    xp: s.xp + xp,
    performance: clamp(s.performance + perfDelta),
    reputation: clamp(s.reputation + (rating >= 4 ? 2 : 1)),
    happiness: clamp(s.happiness + 1),
    tickets: s.tickets.map((x) => (x.id === t.id ? { ...x, status: 'done', result, machine: {}, rt: { mistakes } } : x)),
    assignedTaskId: null,
    runtime: null,
    machine: deep(DEFAULT_MACHINE),
    lastResult: result,
    stats: { ...s.stats, ticketsClosed: s.stats.ticketsClosed + 1, onTime: s.stats.onTime + (onTime ? 1 : 0), lateOrMissed: s.stats.lateOrMissed + (onTime ? 0 : 1) },
    dayStats: { tasksDone: s.dayStats.tasksDone + 1, earned: s.dayStats.earned + money },
  });
  notify(`Ticket closed${onTime ? ' on time' : ' (late)'}: +${formatRupees(money)} and +${xp} XP`, 'success');
  saveGame(true);
}

// Checks whether the active ticket is solved. Called after every action.
export function evaluateTask() {
  const s = state;
  const t = activeTicket(s);
  if (!t || t.status !== 'open') return false;
  if (checkTicket(t, s.machine, s.runtime)) {
    completeTicket(t);
    return true;
  }
  return false;
}

export function runTerminal(raw) {
  const res = executeCommand(raw, state.machine);
  setState({ machine: res.machine });
  if (res.mistake) addMistake(res.mistakeReason);
  evaluateTask();
  return res;
}

export function saveNetwork(cfg) {
  const s = state;
  const m = { ...s.machine, ip: cfg.ip.trim(), mask: cfg.mask.trim(), gateway: cfg.gateway.trim(), dns: cfg.dns.trim() };
  setState({ machine: m });
  const problem = networkProblem(m);
  const t = activeTicket(state);
  const solved = evaluateTask();
  if (t && t.type === 'network' && !solved) addMistake(problem || 'This does not match the network plan in the ticket yet.');
  if (problem) return { ok: false, message: problem };
  if (t && t.type === 'network' && !solved) return { ok: false, message: 'Saved, but it does not match the network plan in the ticket.' };
  return { ok: true, message: 'Configuration saved.' };
}

export function updateRecord(i, field, value) {
  const rt = state.runtime;
  if (!rt || !rt.records) return;
  setState({ runtime: { ...rt, records: rt.records.map((r, k) => (k === i ? { ...r, [field]: value, verified: false } : r)) } });
}

export function verifyRecord(i) {
  const rt = state.runtime;
  if (!rt || !rt.records) return { ok: false, message: 'No record to verify.' };
  const r = rt.records[i];
  if (r.verified) return { ok: true, message: 'Already verified.' };
  const err = validateRecord(r);
  if (err) {
    addMistake(`${r.id}: ${err}`);
    return { ok: false, message: err };
  }
  setState({ runtime: { ...state.runtime, records: state.runtime.records.map((x, k) => (k === i ? { ...x, verified: true } : x)) } });
  playSound('click');
  evaluateTask();
  return { ok: true, message: 'Verified.' };
}

export function answerChoice(optionIndex) {
  const rt = state.runtime;
  const t = activeTicket(state);
  if (!t || t.type !== 'choice' || !rt || !rt.questions) return;
  const q = rt.questions[rt.answered];
  if (!q) return;
  if (optionIndex === q.answer) {
    setState({ runtime: { ...rt, answered: rt.answered + 1, feedback: { ok: true, text: q.explain } } });
    playSound('click');
    evaluateTask();
  } else {
    addMistake('That is not the best answer.');
    setState({ runtime: { ...state.runtime, feedback: { ok: false, text: 'Not the best choice. Think about impact, safety and the rule, then try again.' } } });
  }
}

// Users & Accounts app. op: unlock | reset | enable | disable | addGroup | removeGroup
export function accountsOp(login, op, payload = {}) {
  const rt = state.runtime;
  if (!rt || !rt.users) return { ok: false, message: 'Open an account ticket in the Service Desk first.' };
  if (login !== rt.target) {
    addMistake(`${login} is not the account named in the ticket.`);
    return { ok: false, message: 'Wrong account. Check the ticket again.' };
  }
  if (op === 'reset') {
    const problem = passwordProblem(payload.password);
    if (problem) {
      addMistake(problem);
      return { ok: false, message: problem };
    }
  }
  const users = rt.users.map((u) => {
    if (u.login !== login) return u;
    if (op === 'unlock') return { ...u, locked: false };
    if (op === 'reset') return { ...u, pwdReset: true, mustChange: !!payload.mustChange };
    if (op === 'enable') return { ...u, enabled: true };
    if (op === 'disable') return { ...u, enabled: false };
    if (op === 'addGroup') return u.groups.includes(payload.group) ? u : { ...u, groups: [...u.groups, payload.group] };
    if (op === 'removeGroup') return { ...u, groups: u.groups.filter((g) => g !== payload.group) };
    return u;
  });
  setState({ runtime: { ...state.runtime, users } });
  playSound('click');
  evaluateTask();
  return { ok: true, message: 'Change applied.' };
}

export function installSoftware(id) {
  const rt = state.runtime;
  if (!rt || !rt.catalog) return { ok: false, message: 'Open a software ticket in the Service Desk first.' };
  const item = rt.catalog.find((c) => c.id === id);
  if (!item) return { ok: false, message: 'Package not found.' };
  if (id !== rt.want) {
    const why = item.status === 'blocked' ? 'This software is not approved and comes from an unknown publisher.' : item.status === 'outdated' ? 'This version is outdated and has known security problems.' : 'This is not the software requested in the ticket.';
    addMistake(why);
    return { ok: false, message: why };
  }
  setState({ runtime: { ...rt, installed: [...rt.installed, id] } });
  evaluateTask();
  return { ok: true, message: 'Installed.' };
}

export function connectLink(deviceId, portN) {
  const rt = state.runtime;
  if (!rt || !rt.ports) return { ok: false, message: 'Open a cabling ticket in the Service Desk first.' };
  const links = { ...rt.links };
  if (portN === null) {
    delete links[deviceId];
    setState({ runtime: { ...rt, links } });
    return { ok: true, message: 'Cable removed.' };
  }
  const usedBy = Object.keys(links).find((d) => links[d] === portN && d !== deviceId);
  if (usedBy) return { ok: false, message: `Port ${portN} is already in use.` };
  links[deviceId] = portN;
  setState({ runtime: { ...rt, links } });
  const dev = rt.devices.find((d) => d.id === deviceId);
  const port = rt.ports.find((p) => p.n === portN);
  playSound('click');
  if (port.faulty) {
    addMistake(`Port ${portN} is faulty. No link light.`);
    return { ok: false, message: `Port ${portN} is faulty.` };
  }
  if (port.vlan !== dev.need) {
    addMistake(`${dev.name} does not belong on a ${port.vlan} port.`);
    return { ok: false, message: 'Wrong VLAN for this device.' };
  }
  evaluateTask();
  return { ok: true, message: 'Link is up.' };
}

export function toggleFlag(i) {
  const rt = state.runtime;
  if (!rt || !rt.rows) return;
  const flagged = rt.flagged.includes(i) ? rt.flagged.filter((x) => x !== i) : [...rt.flagged, i];
  setState({ runtime: { ...rt, flagged, result: null } });
}

export function submitSheet() {
  const rt = state.runtime;
  if (!rt || !rt.rows) return { ok: false, message: 'Open an audit ticket in the Service Desk first.' };
  const bad = rt.rows.map((r, i) => (r.bad ? i : -1)).filter((i) => i >= 0);
  const hit = rt.flagged.filter((i) => bad.includes(i)).length;
  const wrong = rt.flagged.length - hit;
  const missedRows = bad.length - hit;
  if (wrong === 0 && missedRows === 0) {
    setState({ runtime: { ...rt, result: 'ok' } });
    evaluateTask();
    return { ok: true, message: 'Audit correct.' };
  }
  const message = `${hit} correct flag${hit === 1 ? '' : 's'}, ${missedRows} bad row${missedRows === 1 ? '' : 's'} missed, ${wrong} good row${wrong === 1 ? '' : 's'} flagged by mistake.`;
  setState({ runtime: { ...rt, result: message } });
  addMistake('The audit is not right yet.');
  return { ok: false, message };
}

// ---------- Store ----------
export function purchaseItem(id) {
  const s = state;
  const skill = getSkillItem(id);
  if (skill) {
    const level = s.skills[id] || 0;
    if (level >= skill.maxLevel) return notify(`${skill.name} is already at max level.`, 'info');
    const price = skill.base * (level + 1);
    if (s.bank < price) return notify(`Not enough money. You need ${formatRupees(price)}.`, 'warn');
    setState({ bank: s.bank - price, skills: { ...s.skills, [id]: level + 1 } });
    notify(`${skill.name} upgraded to level ${level + 1}. Paid ${formatRupees(price)}.`, 'success');
    playSound('coin');
    saveGame(true);
    return true;
  }
  const eq = getEquipmentItem(id);
  if (eq) {
    if (s.equipment[id]) return notify(`${eq.name} is already owned.`, 'info');
    if (s.bank < eq.price) return notify(`Not enough money. You need ${formatRupees(eq.price)}.`, 'warn');
    setState({ bank: s.bank - eq.price, equipment: { ...s.equipment, [id]: true } });
    notify(`${eq.name} purchased. Paid ${formatRupees(eq.price)}.`, 'success');
    playSound('coin');
    saveGame(true);
    return true;
  }
  const cert = getCertItem(id);
  if (cert) {
    if (s.certs.includes(id)) return notify('You already hold this certification.', 'info');
    if (s.designationLevel < cert.minLevel) return notify('Reach the next designation to unlock this exam.', 'warn');
    if (s.bank < cert.price) return notify(`Not enough money. The exam fee is ${formatRupees(cert.price)}.`, 'warn');
    setState({ bank: s.bank - cert.price });
    playSound('coin');
    startQuiz('cert', id);
    return true;
  }
  return false;
}

// ---------- Quizzes: hiring interview, certification exam, job switch interview ----------
export function startQuiz(kind, refId = null) {
  const s = state;
  let questions = [];
  let title = '';
  let subtitle = '';
  if (kind === 'hire') {
    const career = getCareer(s.draft.careerId);
    const company = getCompany(s.draft.companyId);
    questions = [...pickQuestions(['hr'], 2), ...pickQuestions(ROLE_BANKS[s.draft.careerId] || ['hr'], 2)];
    title = `Interview: ${career ? career.title : ''}`;
    subtitle = company ? company.name : '';
  } else if (kind === 'switch') {
    const company = getCompany(refId);
    questions = [...pickQuestions(['hr'], 1), ...pickQuestions(ROLE_BANKS[s.careerId] || ['hr'], 3)];
    title = `Interview at ${company ? company.name : ''}`;
    subtitle = 'Answer at least 3 of 4 correctly to receive an offer.';
  } else {
    const cert = getCertItem(refId);
    questions = pickQuestions(cert.banks, 4);
    title = `Exam: ${cert.name}`;
    subtitle = 'Answer at least 3 of 4 correctly to pass.';
  }
  const quiz = { kind, refId, title, subtitle, questions, index: 0, picked: null, correct: 0, done: false, passed: false, summary: '', offer: 0 };
  if (kind === 'hire') setState({ quiz, screen: 'interview' });
  else setState({ quiz, uiMode: 'quiz' });
}

export function answerQuiz(i) {
  const q = state.quiz;
  if (!q || q.done || q.picked !== null) return;
  const ok = i === q.questions[q.index].answer;
  playSound(ok ? 'click' : 'warn');
  setState({ quiz: { ...q, picked: i, correct: q.correct + (ok ? 1 : 0) } });
}

export function nextQuiz() {
  const q = state.quiz;
  if (!q || q.done || q.picked === null) return;
  if (q.index < q.questions.length - 1) {
    setState({ quiz: { ...q, index: q.index + 1, picked: null } });
    return;
  }
  const s = state;
  const total = q.questions.length;
  const done = { ...q, done: true };
  if (q.kind === 'hire') {
    const career = getCareer(s.draft.careerId);
    const company = getCompany(s.draft.companyId);
    const [lo, hi] = career.salaryRange;
    done.passed = true;
    done.offer = Math.round(((lo + (hi - lo) * (q.correct / total)) * company.salaryMultiplier) / 100) * 100;
    done.summary = `You answered ${q.correct} of ${total} well. Better interviews earn a better starting salary.`;
    setState({ quiz: done });
  } else if (q.kind === 'cert') {
    const cert = getCertItem(q.refId);
    done.passed = q.correct >= 3;
    if (done.passed) {
      done.summary = `Passed with ${q.correct}/${total}. ${cert.name} is now on your profile (+4% salary).`;
      setState({ quiz: done, certs: [...s.certs, cert.id], xp: s.xp + 40 });
      playSound('success');
    } else {
      const refund = Math.round(cert.price / 2);
      done.summary = `Score ${q.correct}/${total}. Not passed this time. Half the fee (${formatRupees(refund)}) was refunded.`;
      setState({ quiz: done, bank: s.bank + refund });
    }
    saveGame(true);
  } else {
    const company = getCompany(q.refId);
    done.passed = q.correct >= 3;
    if (done.passed) {
      const newBase = Math.round((s.baseSalary * (1 + CONFIG.JOB_SWITCH_HIKE)) / 100) * 100;
      done.offer = newBase;
      done.summary = `Offer accepted! You join ${company.name} tomorrow with a ${Math.round(CONFIG.JOB_SWITCH_HIKE * 100)}% hike on your base pay.`;
      setState({ quiz: done, companyId: company.id, baseSalary: newBase, reputation: 50, jobCooldownDay: s.day + 5 });
      playSound('success');
    } else {
      done.summary = `Score ${q.correct}/${total}. No offer this time. You can apply again in 3 days.`;
      setState({ quiz: done, jobCooldownDay: s.day + 3 });
    }
    saveGame(true);
  }
}

export function closeQuiz() {
  setState({ quiz: null, uiMode: 'none' });
}

export function acceptOffer() {
  const q = state.quiz;
  if (!q || q.kind !== 'hire' || !q.done) return;
  startNewGame(state.draft, q.offer);
}

export function applyJob(companyId) {
  const s = state;
  const company = getCompany(companyId);
  if (!company || companyId === s.companyId) return;
  if (s.designationLevel < 1) return notify('Other companies want experience. Earn your first promotion before applying.', 'warn');
  if (s.day < s.jobCooldownDay) return notify(`You can apply again on day ${s.jobCooldownDay}.`, 'warn');
  if (!(company.vacancies[s.careerId] > 0)) return notify('No openings for your role at this company.', 'warn');
  startQuiz('switch', companyId);
}

// ---------- Workplace events ----------
export function resolveEvent(choiceIndex) {
  const s = state;
  const ev = getEvent(s.activeEvent);
  if (!ev) return setState({ uiMode: 'none', activeEvent: null });
  const c = ev.choices[choiceIndex];
  const e = c.effects || {};
  setState({
    performance: clamp(s.performance + (e.performance || 0)),
    reputation: clamp(s.reputation + (e.reputation || 0)),
    energy: clamp(s.energy + (e.energy || 0)),
    happiness: clamp(s.happiness + (e.happiness || 0)),
    bank: s.bank + (e.money || 0),
    xp: s.xp + (e.xp || 0),
    eventsToday: s.eventsToday.map((x) => (x.id === ev.id ? { ...x, done: true } : x)),
    uiMode: 'none',
    activeEvent: null,
  });
  const good = (e.performance || 0) + (e.reputation || 0) + (e.happiness || 0) >= 0;
  notify(c.result, good ? 'success' : 'warn');
  return true;
}

// ---------- Meetings, review and promotion ----------
export function standupBonus() {
  const s = state;
  if (!s.clockedIn) return notify('Clock in before joining the stand-up.', 'warn');
  if (s.flags.standupDay === s.day) return notify("You already attended today's stand-up.", 'info');
  const bonus = Math.round(CONFIG.STANDUP_XP * (s.equipment.headset ? 1.5 : 1) * (1 + 0.06 * s.skills.communication));
  setState({ xp: s.xp + bonus, happiness: clamp(s.happiness + 2), reputation: clamp(s.reputation + 1), flags: { ...s.flags, standupDay: s.day } });
  notify(`Stand-up attended. +${bonus} XP`, 'success');
  saveGame(true);
  return true;
}

export function managerAssign() {
  const s = state;
  setState({ flags: { ...s.flags, metManager: true } });
  if (state.clockedIn) issueTickets();
  else notify('Clock in at the biometric stand and your tickets will arrive.', 'info');
  saveGame(true);
}

export function reviewStatus(s = state) {
  const career = getCareer(s.careerId);
  const nextLevel = s.designationLevel + 1;
  const reasons = [];
  if (!career || nextLevel > 5) return { eligible: false, nextLevel: s.designationLevel, reasons: ['You have reached the top of this career track.'] };
  const xpNeed = CONFIG.XP_LEVELS[nextLevel];
  if (s.xp < xpNeed) reasons.push(`You need ${xpNeed - s.xp} more XP.`);
  const perfNeed = 55 + (nextLevel - 1) * 5;
  if (s.performance < perfNeed) reasons.push(`Performance must reach ${perfNeed} (now ${Math.round(s.performance)}).`);
  const ticketsNeed = CONFIG.TICKETS_FOR_LEVEL[nextLevel];
  if (s.stats.ticketsClosed < ticketsNeed) reasons.push(`Close ${ticketsNeed} tickets in total (done: ${s.stats.ticketsClosed}).`);
  if (s.stats.daysTotal >= 2 && s.stats.daysPresent / s.stats.daysTotal < 0.75) reasons.push('Attendance must be at least 75%.');
  const certNeed = nextLevel >= 5 ? 2 : nextLevel >= 3 ? 1 : 0;
  if (s.certs.length < certNeed) reasons.push(`You need ${certNeed} certification${certNeed > 1 ? 's' : ''} (you have ${s.certs.length}).`);
  return { eligible: reasons.length === 0, nextLevel, reasons, xpNeed, perfNeed, ticketsNeed, certNeed };
}

export function promoteIfEligible() {
  const st = reviewStatus(state);
  if (!st.eligible) return notify('Review: not eligible for promotion yet.', 'info');
  const career = getCareer(state.careerId);
  const before = monthlySalary(state);
  setState({ designationLevel: st.nextLevel, reputation: clamp(state.reputation + 5), happiness: clamp(state.happiness + 10) });
  notify(`Promoted to ${career.designations[st.nextLevel]}! Salary ${formatRupees(before)} → ${formatRupees(monthlySalary(state))}.`, 'success');
  playSound('success');
  saveGame(true);
  return true;
}

// ---------- Small helpers used by components ----------
export function setDraft(patch) {
  setState((s) => ({ draft: { ...s.draft, ...patch } }));
}

export function setDraftLook(patch) {
  setState((s) => ({ draft: { ...s.draft, look: { ...s.draft.look, ...patch } } }));
}

export function setSetting(key, value) {
  setState({ [key]: value });
  if (key === 'audioOn') setAudioEnabled(value);
  if (state.screen === 'game') saveGame(true);
}

export function setUi(mode) {
  setState({ uiMode: mode });
}

export function setScreen(screen) {
  setState({ screen });
}
