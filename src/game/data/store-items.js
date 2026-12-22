// Items sold in the IT Store kiosk and the cafeteria.
export const SKILL_ITEMS = [
  { id: 'communication', name: 'Communication', icon: 'MessageSquare', base: 1500, maxLevel: 5, description: 'Clear emails and calm conversations with users and customers.', benefits: ['+6% money and XP per level on account and email tickets', 'Stand-up meetings give more XP'] },
  { id: 'problemSolving', name: 'Problem-solving', icon: 'Puzzle', base: 1500, maxLevel: 5, description: 'Break big problems into small, testable steps.', benefits: ['+6% money and XP per level on audit, records and log tickets'] },
  { id: 'technical', name: 'Technical Knowledge', icon: 'Cpu', base: 1500, maxLevel: 5, description: 'Know how networks, servers and accounts actually work.', benefits: ['+6% money and XP per level on configuration tickets'] },
  { id: 'timeManagement', name: 'Time Management', icon: 'Timer', base: 1500, maxLevel: 5, description: 'Prioritize work so deadlines stop slipping.', benefits: ['+6% money and XP per level on triage and SLA tickets'] },
  { id: 'troubleshooting', name: 'Troubleshooting', icon: 'Wrench', base: 1500, maxLevel: 5, description: 'Systematic diagnosis: check, isolate, fix, verify.', benefits: ['+6% money and XP per level on diagnosis tickets'] },
];

export const EQUIPMENT_ITEMS = [
  { id: 'laptop', name: 'Laptop RAM & SSD Upgrade', icon: 'Laptop', price: 12000, description: 'Faster boot and quicker tools.', benefits: ['+10% XP from all tickets'] },
  { id: 'monitor', name: 'Second Monitor', icon: 'Monitor', price: 7500, description: 'Dual screens: ticket on one, tools on the other.', benefits: ['+5% money from all tickets', 'A second screen appears on your desk'] },
  { id: 'keyboard', name: 'Mechanical Keyboard', icon: 'Keyboard', price: 2500, description: 'Comfortable typing means less fatigue.', benefits: ['Energy drains 15% slower at work'] },
  { id: 'mouse', name: 'Ergonomic Mouse', icon: 'Mouse', price: 900, description: 'Keeps your wrist relaxed during long tickets.', benefits: ['Energy drains 8% slower at work'] },
  { id: 'headset', name: 'Noise-cancelling Headset', icon: 'Headphones', price: 3500, description: 'Hear clearly during calls and stand-ups.', benefits: ['Stand-up meetings give +50% XP'] },
];

// Certifications: pay the exam fee, then pass a 4-question exam (3 correct needed).
export const CERT_ITEMS = [
  { id: 'itf', name: 'IT Support Fundamentals', icon: 'Headset', price: 4000, minLevel: 0, banks: ['triage', 'hardware'], description: 'Ticket priorities and hardware basics.' },
  { id: 'net', name: 'Networking Fundamentals', icon: 'Network', price: 4500, minLevel: 0, banks: ['subnet'], description: 'IP addressing, DHCP, DNS, switching and routing.' },
  { id: 'win', name: 'Windows Administration', icon: 'Server', price: 5000, minLevel: 1, banks: ['eventlog'], description: 'Services, logs, accounts and safe changes.' },
  { id: 'svc', name: 'Service Management Foundation', icon: 'ClipboardCheck', price: 4500, minLevel: 1, banks: ['triage', 'sla'], description: 'Priorities, SLAs and process discipline.' },
  { id: 'comm', name: 'Business Communication', icon: 'Mail', price: 3500, minLevel: 0, banks: ['email', 'hr'], description: 'Professional writing and workplace behaviour.' },
];

export const FOOD_ITEMS = [
  { id: 'coffee', name: 'Filter Coffee', icon: 'Coffee', price: 40, energy: 14, happy: 3, kind: 'drink', color: '#5a3a22' },
  { id: 'tea', name: 'Masala Chai', icon: 'Coffee', price: 20, energy: 9, happy: 3, kind: 'drink', color: '#b77a45' },
  { id: 'juice', name: 'Fresh Orange Juice', icon: 'GlassWater', price: 55, energy: 11, happy: 4, kind: 'drink', color: '#ff9a1f' },
  { id: 'water', name: 'Water Bottle', icon: 'GlassWater', price: 10, energy: 5, happy: 0, kind: 'drink', color: '#9fd8ff' },
  { id: 'samosa', name: 'Samosa Plate', icon: 'Utensils', price: 60, energy: 18, happy: 5, kind: 'eat', color: '#c9862e' },
  { id: 'sandwich', name: 'Veg Sandwich', icon: 'Sandwich', price: 90, energy: 26, happy: 4, kind: 'eat', color: '#e8d2a0' },
  { id: 'meal', name: 'Lunch Thali', icon: 'Utensils', price: 140, energy: 40, happy: 7, kind: 'eat', color: '#d9a441' },
];

export const getSkillItem = (id) => SKILL_ITEMS.find((s) => s.id === id) || null;
export const getEquipmentItem = (id) => EQUIPMENT_ITEMS.find((e) => e.id === id) || null;
export const getCertItem = (id) => CERT_ITEMS.find((c) => c.id === id) || null;
export const getFoodItem = (id) => FOOD_ITEMS.find((f) => f.id === id) || null;
