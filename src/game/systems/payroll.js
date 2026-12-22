// Salary maths. Pure functions: they read the state and return numbers, nothing else.
import { CONFIG } from '../config';

// Monthly salary = base pay from your offer x level multiplier x certification bonus.
export function monthlySalary(s) {
  const mult = CONFIG.LEVEL_SALARY_MULT[s.designationLevel] || 1;
  const certs = 1 + CONFIG.CERT_SALARY_BONUS * (s.certs ? s.certs.length : 0);
  return Math.round(((s.baseSalary || 0) * mult * certs) / 100) * 100;
}

export function salaryAtLevel(s, level) {
  return monthlySalary({ ...s, designationLevel: level });
}

export function hourlyRate(s) {
  return monthlySalary(s) / (CONFIG.WORKING_DAYS_PER_MONTH * 8.5);
}

// Builds a salary slip for the pay period that just finished.
export function buildPayslip(s) {
  const monthly = monthlySalary(s);
  const present = s.presentInPeriod;
  const gross = Math.round((monthly * present) / CONFIG.PAY_PERIOD_DAYS);
  const bonus = s.performance >= 70 ? Math.round(gross * CONFIG.PERFORMANCE_BONUS_RATE) : 0;
  const overtimeHours = Math.round(((s.overtimeMinPeriod || 0) / 60) * 10) / 10;
  const overtime = Math.round(overtimeHours * hourlyRate(s) * CONFIG.OVERTIME_MULTIPLIER);
  const basic = Math.round(gross * 0.5);
  const pf = Math.round(basic * CONFIG.PF_RATE);
  const tax = gross > 0 ? CONFIG.PROFESSIONAL_TAX : 0;
  const lateFine = (s.lateInPeriod || 0) * CONFIG.LATE_FINE;
  const deductions = pf + tax + lateFine;
  const net = Math.max(0, gross + bonus + overtime - deductions);
  return {
    cycle: (s.payCycles || 0) + 1,
    creditedDay: s.day,
    monthly,
    present,
    gross,
    bonus,
    overtime,
    overtimeHours,
    basic,
    pf,
    tax,
    lateFine,
    deductions,
    net,
    rent: CONFIG.RENT_PER_PERIOD,
    food: CONFIG.FOOD_PER_PERIOD,
  };
}
