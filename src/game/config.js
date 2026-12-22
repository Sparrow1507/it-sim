// Central place for all tweakable game numbers.
// Beginners: change values here to balance the game without touching logic.
export const CONFIG = {
  SAVE_KEY: 'itlife-save-v2',

  // Time: 1 real second = this many in-game minutes.
  // 0.75 means a 9:00-17:30 shift takes about 11 real minutes.
  GAME_MINUTES_PER_SECOND: 0.75,
  DAY_START_MIN: 8 * 60 + 50, // you arrive at 8:50 AM
  SHIFT_START_MIN: 9 * 60,
  LATE_AFTER_MIN: 9 * 60 + 30, // clocking in after 9:30 counts as late
  SHIFT_END_MIN: 17 * 60 + 30, // 5:30 PM. Work after this is overtime
  DAY_END_MIN: 20 * 60, // 8:00 PM: the office closes and the day ends

  // Money
  START_BANK: 5000,
  WORKING_DAYS_PER_MONTH: 22,
  PAY_PERIOD_DAYS: 3, // compressed "month": salary is paid every 3 game days
  PF_RATE: 0.12, // provident fund deduction on basic pay
  PROFESSIONAL_TAX: 200,
  LATE_FINE: 200,
  RENT_PER_PERIOD: 6500,
  FOOD_PER_PERIOD: 2500,
  PERFORMANCE_BONUS_RATE: 0.03,
  OVERTIME_MULTIPLIER: 1.5,
  CERT_SALARY_BONUS: 0.04, // +4% salary per certification
  JOB_SWITCH_HIKE: 0.2, // +20% base salary when you switch company

  // Progression
  XP_LEVELS: [0, 200, 550, 1100, 1900, 3000], // XP needed for designation 0..5
  TICKETS_FOR_LEVEL: [0, 4, 12, 24, 40, 60], // total tickets closed needed
  LEVEL_SALARY_MULT: [1, 1.3, 1.7, 2.2, 2.9, 3.6],
  ATTENDANCE_XP: 10,
  CLOCK_IN_XP: 5,
  STANDUP_XP: 8,

  // Energy
  ENERGY_DRAIN_PER_SEC: 0.035,
  ENERGY_DAY_RESTORE: 30,

  // Player controller (meters per second)
  WALK_SPEED: 2.3,
  SPRINT_MULTIPLIER: 1.7,
  PLAYER_RADIUS: 0.3,
  EYE_HEIGHT: 1.64,
  INTERACT_RANGE: 2.3,
  MOUSE_SENSITIVITY: 0.0022,
  JUMP_SPEED: 3.1,

  AUTOSAVE_MS: 10000,
};

// The daily routine shown in the HUD.
export const SCHEDULE = [
  { from: 8 * 60 + 50, to: 9 * 60 + 30, label: 'Arrive & clock in' },
  { from: 9 * 60 + 30, to: 10 * 60, label: 'Team stand-up (meeting room)' },
  { from: 10 * 60, to: 12 * 60 + 30, label: 'Work on tickets' },
  { from: 12 * 60 + 30, to: 13 * 60 + 30, label: 'Lunch break (cafeteria)' },
  { from: 13 * 60 + 30, to: 17 * 60 + 30, label: 'Tickets & urgent requests' },
  { from: 17 * 60 + 30, to: 20 * 60, label: 'Clock out (or overtime)' },
];
