// The four starting career roles. Add new roles here later.
import { CONFIG } from '../config';

export const CAREERS = [
  {
    id: 'support',
    title: 'IT Support Engineer',
    icon: 'Headset',
    color: '#22d3ee',
    description:
      'The first point of contact for employees. You solve laptop, login, printer and software problems and keep people productive.',
    responsibilities: [
      'Resolve employee IT tickets',
      'Troubleshoot computers and networks at user level',
      'Install and configure software',
      'Resolve login and password problems',
      'Escalate tickets you cannot solve',
    ],
    requiredSkills: ['Troubleshooting', 'Communication', 'Windows basics'],
    dailyRoutine: ['Check ticket queue', 'Triage by urgency', 'Resolve and document', 'Call back users'],
    salaryRange: [15000, 25000],
    designations: [
      'IT Support Engineer – Fresher',
      'IT Support Engineer – L1',
      'IT Support Engineer – L2',
      'Senior IT Support Engineer',
      'IT Support Lead',
      'IT Support Manager',
    ],
  },
  {
    id: 'system',
    title: 'System Engineer',
    icon: 'Server',
    color: '#a78bfa',
    description:
      'You keep servers and user accounts healthy. Installs, permissions, backups and service fixes are your daily work.',
    responsibilities: [
      'Operating system installation and maintenance',
      'Create and manage user accounts',
      'Monitor and restart failed services',
      'Perform backups and checks',
      'Troubleshoot Windows and Linux systems',
    ],
    requiredSkills: ['Windows Server', 'Command line', 'Attention to detail'],
    dailyRoutine: ['Review server alerts', 'Process account requests', 'Patch and maintain', 'Document changes'],
    salaryRange: [18000, 30000],
    designations: [
      'System Engineer – Fresher',
      'Junior System Engineer',
      'System Engineer',
      'Senior System Engineer',
      'Infrastructure Lead',
      'Infrastructure Manager',
    ],
  },
  {
    id: 'network',
    title: 'Network Engineer',
    icon: 'Network',
    color: '#34d399',
    description:
      'You make sure every device can talk to every other device. IP addressing, switches, routers and connectivity are your domain.',
    responsibilities: [
      'Monitor network connectivity',
      'Configure IP addresses and gateways',
      'Troubleshoot outages and slow links',
      'Understand switching and routing basics',
      'Resolve connectivity tickets',
    ],
    requiredSkills: ['IP addressing', 'Subnetting', 'Ping and tracert'],
    dailyRoutine: ['Check network dashboards', 'Fix connectivity tickets', 'Verify switch ports', 'Update diagrams'],
    salaryRange: [18000, 30000],
    designations: [
      'Network Engineer – Fresher',
      'Junior Network Engineer',
      'Network Engineer',
      'Senior Network Engineer',
      'Network Lead',
      'Network Manager',
    ],
  },
  {
    id: 'process',
    title: 'Process Associate',
    icon: 'ClipboardCheck',
    color: '#fbbf24',
    description:
      'You keep business records accurate and customers happy. Verification, data quality and clear email replies matter most.',
    responsibilities: [
      'Verify customer information',
      'Maintain accurate records',
      'Follow standard operating procedures',
      'Handle customer email communication',
      'Meet productivity and quality targets',
    ],
    requiredSkills: ['Attention to detail', 'Communication', 'Spreadsheets'],
    dailyRoutine: ['Open work queue', 'Verify records', 'Reply to customers', 'Log quality checks'],
    salaryRange: [12000, 22000],
    designations: [
      'Process Associate – Fresher',
      'Senior Process Associate',
      'Process Specialist',
      'Team Leader',
      'Assistant Manager',
      'Operations Manager',
    ],
  },
];

export function getCareer(id) {
  return CAREERS.find((c) => c.id === id) || null;
}

// Monthly salary before level multipliers (midpoint of the range, company-adjusted later).
export function baseMonthlySalary(career, company) {
  if (!career || !company) return 0;
  const mid = (career.salaryRange[0] + career.salaryRange[1]) / 2;
  return Math.round((mid * company.salaryMultiplier) / 100) * 100;
}

export function salaryForLevel(career, company, level) {
  const mult = CONFIG.LEVEL_SALARY_MULT[level] || 1;
  return Math.round((baseMonthlySalary(career, company) * mult) / 100) * 100;
}
