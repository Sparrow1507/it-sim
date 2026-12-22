// DAILY TICKETS.
// Every game day a fresh queue of tickets is generated from the templates below.
// Names, addresses and data are randomized, so tickets feel new each day.
//
// A ticket is plain data (so it can be saved). The "check" function of its template
// decides when it is solved.
import { DEFAULT_MACHINE, networkProblem, sameSubnet } from '../systems/terminal';
import { pickQuestions } from './questions';

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => {
  const c = [...a];
  for (let i = c.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const first = (name) => name.split(' ')[0];

export const PEOPLE = [
  { name: 'Priya Menon', login: 'priya.m', dept: 'Finance' },
  { name: 'Karthik Raj', login: 'karthik.r', dept: 'Sales' },
  { name: 'Sneha Patil', login: 'sneha.p', dept: 'HR' },
  { name: 'Imran Shaikh', login: 'imran.s', dept: 'Finance' },
  { name: 'Lakshmi Rao', login: 'lakshmi.r', dept: 'Support' },
  { name: 'Tarun Verma', login: 'tarun.v', dept: 'Sales' },
  { name: 'Divya Nair', login: 'divya.n', dept: 'HR' },
  { name: 'Aditya Singh', login: 'aditya.s', dept: 'Support' },
];
const NEW_HIRES = [
  { name: 'Kavya Suresh', login: 'kavya.s' },
  { name: 'Rahul Bose', login: 'rahul.b' },
  { name: 'Nisha Jain', login: 'nisha.j' },
  { name: 'Farid Khan', login: 'farid.k' },
  { name: 'Anita Pillai', login: 'anita.p' },
];
export const ALL_GROUPS = ['Users', 'Finance', 'HR', 'Sales', 'Support', 'Administrators'];

// ---------- helpers that build ticket data ----------
function directory(change) {
  const users = shuffle(PEOPLE)
    .slice(0, 5)
    .map((p) => ({ login: p.login, name: p.name, dept: p.dept, locked: false, enabled: true, groups: ['Users', p.dept], pwdReset: false, mustChange: false }));
  const target = users[rnd(users.length)];
  change(target);
  return { users, target: target.login, mistakes: 0 };
}

const SOFT = [
  { key: 'meet', name: 'MeetNow Conferencing', latest: '6.2', old: '4.8', bad: 'MeetNow Unlocked (repack)' },
  { key: 'pdf', name: 'DocuView PDF Reader', latest: '24.1', old: '19.0', bad: 'DocuView Pro Free Crack' },
  { key: 'vpn', name: 'SecureLink VPN Client', latest: '5.4', old: '3.9', bad: 'FreeVPN Turbo' },
  { key: 'zip', name: 'PackIt Archiver', latest: '9.0', old: '7.2', bad: 'PackIt Keygen Edition' },
  { key: 'agent', name: 'WatchTower Monitoring Agent', latest: '3.3', old: '2.1', bad: 'RemoteAdmin Anywhere' },
];
function softwareRt(key) {
  const target = SOFT.find((s) => s.key === key);
  const catalog = SOFT.map((s) => ({ id: `${s.key}-new`, name: s.name, version: s.latest, publisher: 'Verified publisher', status: 'approved' }));
  catalog.push({ id: `${key}-old`, name: target.name, version: target.old, publisher: 'Verified publisher', status: 'outdated' });
  catalog.push({ id: `${key}-bad`, name: target.bad, version: '1.0', publisher: 'Unknown publisher', status: 'blocked' });
  return { catalog: shuffle(catalog), installed: [], want: `${key}-new`, mistakes: 0 };
}

function topologyRt() {
  const faulty = 1 + rnd(4);
  const ports = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, vlan: n <= 4 ? 'staff' : n <= 6 ? 'finance' : n === 7 ? 'guest' : 'uplink', faulty: n === faulty }));
  return {
    devices: [
      { id: 'pc1', name: 'STAFF-PC-11', need: 'staff' },
      { id: 'pc2', name: 'STAFF-PC-12', need: 'staff' },
      { id: 'fin', name: 'FIN-PC-03', need: 'finance' },
      { id: 'rtr', name: 'Router R1', need: 'uplink' },
    ],
    ports,
    links: {},
    mistakes: 0,
  };
}

const COMPANY_NAMES = ['Apex Traders', 'BlueLeaf Foods', 'Cobalt Tools', 'Delta Prints', 'Evergreen Agro', 'Falcon Motors', 'Granite Works', 'Harbor Textiles'];
function sheetRt() {
  const rows = shuffle(COMPANY_NAMES)
    .slice(0, 7)
    .map((c, i) => {
      const qty = 2 + rnd(18);
      const price = (4 + rnd(40)) * 50;
      return { inv: `INV-${3100 + rnd(50) * 10 + i}`, customer: c, qty, price, total: qty * price, bad: false };
    });
  const idx = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 3);
  rows[idx[0]].total += (1 + rnd(4)) * 100;
  rows[idx[0]].bad = true;
  rows[idx[1]].qty = -rows[idx[1]].qty;
  rows[idx[1]].bad = true;
  rows[idx[2]].customer = '';
  rows[idx[2]].bad = true;
  return { rows, flagged: [], result: null, mistakes: 0 };
}

const CUSTOMERS = [
  ['Ravi Kumar', '9876543210', 'ravi.kumar@mailbox.com', '560034'],
  ['Sneha Patil', '9876543212', 'sneha.patil@mail.com', '411001'],
  ['Imran Shaikh', '9123456780', 'imran.shaikh@gmail.com', '560023'],
  ['Lakshmi Rao', '9988776655', 'lakshmi.rao@corp.in', '682001'],
  ['Tarun Verma', '9012345678', 'tarun.verma@mail.in', '122001'],
  ['Meena Joshi', '9345678123', 'meena.joshi@inbox.com', '380015'],
  ['Arun Das', '9567812340', 'arun.das@webmail.com', '700091'],
  ['Pooja Sethi', '9871203456', 'pooja.sethi@mail.com', '110085'],
];
function recordsRt() {
  const base = 1000 + rnd(800) * 10;
  const records = shuffle(CUSTOMERS)
    .slice(0, 5)
    .map((c, i) => ({ id: `C-${base + i}`, name: c[0], phone: c[1], email: c[2], pin: c[3], expect: { phone: c[1], email: c[2], pin: c[3] }, note: 'All details confirmed on call.', verified: false }));
  shuffle([0, 1, 2, 3, 4])
    .slice(0, 3)
    .forEach((i, k) => {
      const r = records[i];
      const kind = k === 0 ? 'phone' : k === 1 ? 'email' : pick(['pin', 'phone', 'email']);
      if (kind === 'phone') {
        r.phone = pick([r.phone.slice(0, 5) + '-' + r.phone.slice(5, 9), r.phone.slice(0, 9)]);
        r.note = `Customer confirmed phone: ${r.expect.phone}`;
      } else if (kind === 'email') {
        r.email = pick([r.email.replace('@', '#'), r.email.replace(/\.[a-z]+$/, '')]);
        r.note = `Customer confirmed email: ${r.expect.email}`;
      } else {
        r.pin = r.pin.slice(0, 4);
        r.note = `Customer confirmed PIN code: ${r.expect.pin}`;
      }
    });
  return { records, mistakes: 0 };
}

function choiceRt(banks, n) {
  return { questions: pickQuestions(banks, n), answered: 0, feedback: null, mistakes: 0 };
}

// Checks one customer record. Returns an error message or null.
export function validateRecord(r) {
  const phone = (r.phone || '').trim();
  const email = (r.email || '').trim();
  const pin = (r.pin || '').trim();
  if (!/^\d{10}$/.test(phone)) return 'Phone must be exactly 10 digits (no spaces or dashes).';
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return 'Email must contain @ and a domain such as .com.';
  if (!/^\d{6}$/.test(pin)) return 'PIN code must be exactly 6 digits.';
  if (r.expect && (phone !== r.expect.phone || email.toLowerCase() !== r.expect.email || pin !== r.expect.pin)) {
    return 'The details do not match what the customer confirmed in the note.';
  }
  return null;
}

// ---------- ticket templates ----------
const TPL = {
  // ===== IT SUPPORT =====
  apipa: {
    career: ['support'], type: 'terminal', app: 'terminal', skill: 'troubleshooting', difficulty: 'Easy', reward: 420, xp: 30,
    make() {
      const u = pick(PEOPLE);
      return {
        title: 'Laptop shows "No Internet"',
        from: `${u.name}, ${u.dept}`,
        description: `${first(u.name)} sees a yellow warning on the network icon and no website opens. Find out why the laptop has no proper IP address, fix it and prove the internet works.`,
        steps: ['Open Terminal and run: ipconfig', 'An IPv4 address starting with 169.254 means DHCP did not answer.', 'Run: ipconfig /release   then   ipconfig /renew', 'Prove it works: ping 8.8.8.8'],
        machine: { ip: `169.254.${10 + rnd(200)}.${2 + rnd(250)}`, mask: '255.255.0.0', gateway: '' },
        explanation: 'An address starting with 169.254 is an APIPA address. Windows assigns it when no DHCP server answers. Release and renew asks DHCP again, and a successful ping to 8.8.8.8 proves the path to the internet works.',
      };
    },
    check: (t, m) => m.pingInternet === true,
  },
  dns: {
    career: ['support', 'network'], type: 'terminal', app: 'terminal', skill: 'troubleshooting', difficulty: 'Medium', reward: 480, xp: 34,
    make() {
      const u = pick(PEOPLE);
      return {
        title: 'Intranet site will not open',
        from: `${u.name}, ${u.dept}`,
        description: `The intranet server moved to a new address last night. Everyone else can open it, but ${first(u.name)}'s PC still tries the old address. Internet sites work fine.`,
        steps: ['Test the name: ping intranet.corp.local (it fails and shows the OLD address)', 'Ask the DNS server: nslookup intranet.corp.local (it shows the NEW address)', 'Clear the stale cache: ipconfig /flushdns', 'Test again: ping intranet.corp.local'],
        machine: { dnsStale: true },
        explanation: 'Windows remembers name lookups in a local DNS cache. After a server moves, the PC may keep using the old address. nslookup asks the DNS server directly, which proves the server is right and the cache is stale. Flushing the cache fixes it.',
      };
    },
    check: (t, m) => m.dnsFlushed === true && m.resolved === true,
  },
  triage: {
    career: ['support'], type: 'choice', app: 'tickets', skill: 'timeManagement', difficulty: 'Easy', reward: 380, xp: 28,
    make: () => ({
      title: 'Triage the incoming queue',
      from: 'Service Desk Queue',
      description: 'Several tickets arrived at once. Set the right priority for each one. Business impact, deadlines and the number of people affected decide urgency.',
      steps: ['Read each ticket.', 'Pick the priority that matches the business impact.'],
      rt: choiceRt(['triage'], 4),
      explanation: 'Priority is about business impact and urgency, not who shouts loudest. Critical is for outages, executives with deadlines and security incidents.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },
  hardware: {
    career: ['support'], type: 'choice', app: 'tickets', skill: 'troubleshooting', difficulty: 'Medium', reward: 400, xp: 30,
    make: () => ({
      title: 'Diagnose faulty hardware',
      from: 'Walk-in desk',
      description: 'Three colleagues describe hardware symptoms at the IT desk. Identify the most likely cause for each so you swap the right part first time.',
      steps: ['Read the symptoms carefully.', 'Choose the most likely cause or first check.'],
      rt: choiceRt(['hardware'], 3),
      explanation: 'Good hardware troubleshooting starts with the cheapest, most likely cause: power, cables, memory, heat.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },
  unlock: {
    career: ['support'], type: 'accounts', app: 'accounts', skill: 'communication', difficulty: 'Easy', reward: 400, xp: 28,
    make() {
      const rt = directory((u) => {
        u.locked = true;
      });
      const u = rt.users.find((x) => x.login === rt.target);
      return {
        title: `Account locked: ${u.name}`,
        from: `${u.name}, ${u.dept}`,
        description: `${first(u.name)} typed the wrong password too many times after a holiday and is locked out. Identity was verified by phone. Unlock the account and set a temporary password.`,
        steps: ['Open Users & Accounts.', `Select ${u.login} and click Unlock.`, 'Reset the password (8+ characters, a number and a symbol).', 'Tick "User must change password at next sign-in".'],
        rt,
        explanation: 'A temporary password must be changed at next sign-in, so only the user knows the final password. Never unlock an account without verifying identity first.',
      };
    },
    check: (t, m, rt) => {
      const u = rt.users.find((x) => x.login === rt.target);
      return !!u && !u.locked && u.pwdReset && u.mustChange;
    },
  },
  install: {
    career: ['support'], type: 'software', app: 'software', skill: 'technical', difficulty: 'Easy', reward: 380, xp: 26,
    make() {
      const u = pick(PEOPLE);
      const s = pick(SOFT.filter((x) => x.key !== 'agent'));
      return {
        title: `Software request: ${s.name}`,
        from: `${u.name}, ${u.dept}`,
        description: `${first(u.name)} needs ${s.name} for a client project. Install the approved, latest version from Software Center. Do not install outdated or unapproved software.`,
        steps: ['Open Software Center.', `Find ${s.name}.`, 'Check the version, publisher and approval status.', 'Install the approved latest version.'],
        rt: softwareRt(s.key),
        explanation: 'Only approved software from verified publishers is allowed. Old versions have known security holes, and "free" repacks often carry malware.',
      };
    },
    check: (t, m, rt) => rt.installed.includes(rt.want),
  },

  // ===== SYSTEM ENGINEER =====
  newuser: {
    career: ['system'], type: 'terminal', app: 'terminal', skill: 'technical', difficulty: 'Easy', reward: 450, xp: 32,
    make() {
      const h = pick(NEW_HIRES);
      const group = pick(['Finance', 'HR', 'Sales', 'Support']);
      return {
        title: `New hire account: ${h.name}`,
        from: 'HR Onboarding',
        description: `${h.name} joins the ${group} team today. Create the local account ${h.login} with a strong password and add it to the ${group} group. Standard rights only.`,
        steps: [`Create the account: net user ${h.login} <password> /add`, 'Password rule: 8+ characters, a number and a symbol (for example Welcome@2024).', `Add to the team group: net localgroup ${group} ${h.login} /add`, `Check your work: net user ${h.login}`],
        params: { login: h.login, group },
        explanation: 'Password policy makes accounts hard to guess. Group membership gives the person exactly the access their team needs, and nothing more (least privilege).',
      };
    },
    check: (t, m) => m.accounts.includes(t.params.login) && (m.groups[t.params.group] || []).includes(t.params.login),
  },
  service: {
    career: ['system'], type: 'terminal', app: 'terminal', skill: 'troubleshooting', difficulty: 'Medium', reward: 500, xp: 36,
    make() {
      const s = pick([
        { svc: 'Spooler', label: 'Print Spooler', effect: 'nobody on the floor can print' },
        { svc: 'W32Time', label: 'Windows Time', effect: 'the server clock is drifting and sign-ins are failing' },
        { svc: 'wuauserv', label: 'Windows Update', effect: 'security patches are not installing' },
      ]);
      return {
        title: `${s.label} service stopped on FILE-SRV01`,
        from: 'Monitoring alert',
        description: `The ${s.label} service (${s.svc}) is stopped and set to manual start, so ${s.effect}. Start it and make sure it starts automatically after a reboot.`,
        steps: [`Check it: sc query ${s.svc}`, `Start it: sc start ${s.svc}`, `Make it automatic: sc config ${s.svc} start= auto`],
        params: { service: s.svc },
        machine: { hostname: 'FILE-SRV01', services: { ...DEFAULT_MACHINE.services, [s.svc]: { state: 'STOPPED', start: 'manual' } } },
        explanation: 'Starting the service fixes today. Setting the start type to automatic stops the problem from coming back after the next restart.',
      };
    },
    check: (t, m) => {
      const s = m.services[t.params.service];
      return !!s && s.state === 'RUNNING' && s.start === 'auto';
    },
  },
  leastpriv: {
    career: ['system'], type: 'accounts', app: 'accounts', skill: 'technical', difficulty: 'Medium', reward: 480, xp: 34,
    make() {
      const rt = directory((u) => {
        u.groups = ['Users', 'Administrators'];
      });
      const u = rt.users.find((x) => x.login === rt.target);
      return {
        title: `Audit finding: ${u.login} has admin rights`,
        from: 'Security audit',
        description: `An audit found that ${u.name} (${u.dept}) is in the Administrators group by mistake and is missing from the ${u.dept} group. Fix the memberships.`,
        steps: ['Open Users & Accounts.', `Select ${u.login}.`, 'Remove the account from Administrators.', `Add the account to the ${u.dept} group.`],
        params: { group: u.dept },
        rt,
        explanation: 'Least privilege means people get only the access their job needs. Extra admin accounts are the first thing attackers look for.',
      };
    },
    check: (t, m, rt) => {
      const u = rt.users.find((x) => x.login === rt.target);
      return !!u && !u.groups.includes('Administrators') && u.groups.includes(t.params.group);
    },
  },
  offboard: {
    career: ['system'], type: 'accounts', app: 'accounts', skill: 'technical', difficulty: 'Easy', reward: 420, xp: 30,
    make() {
      const rt = directory(() => {});
      const u = rt.users.find((x) => x.login === rt.target);
      return {
        title: `Leaver: disable ${u.login}`,
        from: 'HR Offboarding',
        description: `${u.name} left the company yesterday. Disable the account and remove it from every group so the access cannot be used.`,
        steps: ['Open Users & Accounts.', `Select ${u.login} and click Disable.`, 'Remove the account from all groups.'],
        rt,
        explanation: 'Leaver accounts are disabled (not deleted) so files and audit history stay intact, and group access is removed so nothing can be reached.',
      };
    },
    check: (t, m, rt) => {
      const u = rt.users.find((x) => x.login === rt.target);
      return !!u && !u.enabled && u.groups.length === 0;
    },
  },
  eventlog: {
    career: ['system'], type: 'choice', app: 'tickets', skill: 'problemSolving', difficulty: 'Medium', reward: 440, xp: 32,
    make: () => ({
      title: 'Review server alerts',
      from: 'Vikram Rao, Technical Lead',
      description: 'Vikram forwarded three items from the overnight server logs. Decide what each one means and what to do.',
      steps: ['Read each log entry or situation.', 'Choose the correct meaning or safest action.'],
      rt: choiceRt(['eventlog'], 3),
      explanation: 'Logs tell you what happened before users notice. Reading them correctly is the core of a system engineer\'s job.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },
  agent: {
    career: ['system'], type: 'software', app: 'software', skill: 'technical', difficulty: 'Easy', reward: 400, xp: 28,
    make: () => ({
      title: 'Deploy monitoring agent to APP-SRV02',
      from: 'Vikram Rao, Technical Lead',
      description: 'A new application server is missing the monitoring agent, so nobody will be alerted if it fails. Install the approved, latest WatchTower Monitoring Agent.',
      steps: ['Open Software Center.', 'Find WatchTower Monitoring Agent.', 'Install the approved latest version only.'],
      rt: softwareRt('agent'),
      explanation: 'Every server needs monitoring from day one. Remote-admin tools from unknown publishers are a common back door, so they are blocked.',
    }),
    check: (t, m, rt) => rt.installed.includes(rt.want),
  },

  // ===== NETWORK ENGINEER =====
  staticip: {
    career: ['network'], type: 'network', app: 'network', skill: 'technical', difficulty: 'Medium', reward: 480, xp: 34,
    make() {
      const n = 10 + rnd(80);
      const gateway = `192.168.${n}.1`;
      const mask = '255.255.255.0';
      const server = `192.168.${n}.10`;
      const good = `192.168.${n}.${20 + rnd(200)}`;
      const variant = rnd(4);
      const info = `Network plan: gateway ${gateway}, mask ${mask}. Reserved: .1 (router) and .10 (file server).`;
      let machine;
      let title;
      let problem;
      if (variant === 0) {
        machine = { ip: `10.10.${rnd(9)}.25`, mask, gateway };
        title = 'PC has an IP from the wrong network';
        problem = 'It was given a static IP from another network, so it cannot reach its router.';
      } else if (variant === 1) {
        machine = { ip: good, mask, gateway: `192.168.${n + 1}.1` };
        title = 'PC has the wrong default gateway';
        problem = 'The default gateway was typed incorrectly, so nothing outside the local network works.';
      } else if (variant === 2) {
        machine = { ip: server, mask, gateway };
        title = 'IP address conflict with the file server';
        problem = 'Someone gave this PC the same address as the file server. Both keep dropping off the network.';
      } else {
        machine = { ip: good, mask: '255.255.0.0', gateway };
        title = 'PC has the wrong subnet mask';
        problem = 'The subnet mask does not match the network plan, which breaks routing to other floors.';
      }
      return {
        title,
        from: 'Desk Support, Floor 2',
        description: `${problem} ${info}`,
        steps: ['Open Network Settings.', `Gateway must be ${gateway} and mask ${mask}.`, `Use a free address between 192.168.${n}.2 and 192.168.${n}.254 (not .1 or .10).`, 'Click Save configuration.'],
        params: { gateway, mask, reserved: [gateway, server] },
        machine: { ...machine, dns: server },
        explanation: 'A PC can only talk to its gateway when both are in the same subnet, and every address on a network must be unique. With mask 255.255.255.0, the first three numbers must match.',
      };
    },
    check: (t, m) => !networkProblem(m) && m.gateway === t.params.gateway && m.mask === t.params.mask && sameSubnet(m.ip, t.params.gateway, t.params.mask) && !t.params.reserved.includes(m.ip),
  },
  linkdown: {
    career: ['network'], type: 'terminal', app: 'terminal', skill: 'troubleshooting', difficulty: 'Medium', reward: 500, xp: 36,
    make() {
      const n = 10 + rnd(80);
      const gateway = `192.168.${n}.1`;
      return {
        title: 'No network after desk move',
        from: 'Facilities team',
        description: 'After a desk move this PC has no network at all. The cable is plugged in. Check the adapter, bring it up, confirm the gateway answers and trace the path to the internet.',
        steps: ['Check the adapter: netsh interface show interface', 'Enable it: netsh interface set interface Ethernet enable', `Test the gateway: ping ${gateway}`, 'Trace the route: tracert 8.8.8.8'],
        machine: { linkUp: false, ip: `192.168.${n}.57`, gateway, dns: `192.168.${n}.10` },
        explanation: 'Always check the lowest layer first. A disabled adapter looks like a big outage, but it is a one-line fix. Then test step by step: gateway (local network), then tracert (path to the internet).',
      };
    },
    check: (t, m) => m.linkUp === true && m.pingGateway === true && m.traced === true,
  },
  topology: {
    career: ['network'], type: 'topology', app: 'topology', skill: 'technical', difficulty: 'Medium', reward: 520, xp: 38,
    make() {
      const rt = topologyRt();
      const bad = rt.ports.find((p) => p.faulty).n;
      return {
        title: 'Patch a new team into switch SW-2F-01',
        from: 'Neha Kapoor, Project Manager',
        description: `A new team moved in. Connect each device to a working switch port in the correct VLAN. Port plan: 1-4 Staff (VLAN 10), 5-6 Finance (VLAN 20), 7 Guest, 8 Uplink to router. Port ${bad} is faulty.`,
        steps: ['Open Network Planner.', 'Click a device, then click a switch port to connect it.', 'Staff PCs go to Staff ports, the Finance PC to a Finance port, the router to the Uplink port.', `Do not use faulty port ${bad}.`],
        rt,
        explanation: 'VLANs keep departments separate on the same switch. A PC plugged into the wrong VLAN lands in the wrong network, and the router must sit on the uplink port to carry traffic out.',
      };
    },
    check: (t, m, rt) =>
      rt.devices.every((d) => {
        const p = rt.ports.find((x) => x.n === rt.links[d.id]);
        return !!p && !p.faulty && p.vlan === d.need;
      }),
  },
  subnet: {
    career: ['network'], type: 'choice', app: 'tickets', skill: 'technical', difficulty: 'Easy', reward: 400, xp: 30,
    make: () => ({
      title: 'Network fundamentals check',
      from: 'Vikram Rao, Technical Lead',
      description: 'Vikram is preparing the on-call rota and wants to confirm the basics before giving you access to the core switches.',
      steps: ['Answer each networking question.'],
      rt: choiceRt(['subnet'], 4),
      explanation: 'IP addressing, DHCP, DNS, switching and routing are the building blocks of every network ticket you will ever solve.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },

  // ===== PROCESS ASSOCIATE =====
  kyc: {
    career: ['process'], type: 'records', app: 'records', skill: 'problemSolving', difficulty: 'Medium', reward: 460, xp: 34,
    make: () => ({
      title: 'Customer KYC verification batch',
      from: 'Compliance team',
      description: 'Five customer records must be verified before the evening batch. Some fields contain typos. Use the customer note to correct each invalid field, then verify the record.',
      steps: ['Open Customer Records.', 'Phone: exactly 10 digits. Email: needs @ and a domain. PIN code: exactly 6 digits.', 'Fix wrong fields using the customer note.', 'Click Verify on every record.'],
      rt: recordsRt(),
      explanation: 'Data validation catches typos before they reach billing and compliance. Always check against the source (here, the customer note), never guess.',
    }),
    check: (t, m, rt) => rt.records.length > 0 && rt.records.every((r) => r.verified),
  },
  invoice: {
    career: ['process'], type: 'sheet', app: 'sheet', skill: 'problemSolving', difficulty: 'Medium', reward: 480, xp: 34,
    make: () => ({
      title: 'Invoice sheet audit',
      from: 'Finance operations',
      description: 'The weekly invoice sheet has three bad rows. Find and flag every row with a problem, then submit the audit.',
      steps: ['Open Sheets.', 'Check that Total = Qty × Unit price.', 'Quantity cannot be negative and Customer cannot be empty.', 'Flag each bad row, then click Submit audit.'],
      rt: sheetRt(),
      explanation: 'Spot checks like "does quantity × price equal the total?" catch most spreadsheet errors. Flagging rows (instead of silently fixing them) keeps an audit trail.',
    }),
    check: (t, m, rt) => rt.result === 'ok',
  },
  email: {
    career: ['process'], type: 'choice', app: 'tickets', skill: 'communication', difficulty: 'Easy', reward: 380, xp: 28,
    make: () => ({
      title: 'Customer email responses',
      from: 'Customer inbox',
      description: 'Three customer emails are waiting. Choose the most professional response for each situation.',
      steps: ['Read each situation.', 'Choose the reply a professional would send.'],
      rt: choiceRt(['email'], 3),
      explanation: 'Professional replies are calm, factual and action-focused. Verify first, then promise only what you can deliver.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },
  sla: {
    career: ['process'], type: 'choice', app: 'tickets', skill: 'timeManagement', difficulty: 'Easy', reward: 380, xp: 28,
    make: () => ({
      title: 'Process & SLA check',
      from: 'Neha Kapoor, Project Manager',
      description: 'Neha is reviewing how the team handles deadlines and quality targets. Show that you understand the process.',
      steps: ['Answer each process question.'],
      rt: choiceRt(['sla'], 3),
      explanation: 'Operations teams live by SLAs and quality targets. Speed without accuracy just moves the work to someone else.',
    }),
    check: (t, m, rt) => rt.answered >= rt.questions.length,
  },
};

const FIRST_TICKET = { support: 'apipa', system: 'newuser', network: 'staticip', process: 'kyc' };
const PRIORITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const PRIORITY_MULT = { Critical: 1.3, High: 1.15, Medium: 1, Low: 0.9 };
const DUE_TIMES = {
  3: [11 * 60 + 30, 14 * 60, 16 * 60 + 30],
  4: [11 * 60, 13 * 60, 15 * 60, 17 * 60],
  5: [10 * 60 + 45, 12 * 60 + 15, 14 * 60, 15 * 60 + 45, 17 * 60 + 30],
};

// Creates the ticket queue for one day.
export function generateTickets(careerId, day, level) {
  const keys = Object.keys(TPL).filter((k) => TPL[k].career.includes(careerId));
  const count = Math.min(5, 3 + Math.floor(level / 2));
  let order = shuffle(keys);
  if (day === 1 && FIRST_TICKET[careerId]) order = [FIRST_TICKET[careerId], ...order.filter((k) => k !== FIRST_TICKET[careerId])];
  while (order.length < count) order = [...order, ...shuffle(keys)];
  order = order.slice(0, count);
  const prios = day === 1 ? ['Medium', 'Medium', 'Low'] : shuffle(['Critical', 'High', 'Medium', 'Medium', 'Low']).slice(0, count).sort((a, b) => PRIORITY_RANK[a] - PRIORITY_RANK[b]);
  const dues = day === 1 ? [12 * 60 + 30, 15 * 60, 17 * 60 + 15] : DUE_TIMES[count];
  const scale = 1 + 0.15 * level;
  return order.map((key, i) => {
    const tpl = TPL[key];
    const made = tpl.make();
    const priority = prios[i] || 'Medium';
    return {
      id: `d${day}-${i + 1}`,
      tpl: key,
      day,
      status: 'open',
      started: false,
      type: tpl.type,
      app: tpl.app,
      skill: tpl.skill,
      difficulty: tpl.difficulty,
      priority,
      due: dues[i],
      reward: Math.round((tpl.reward * PRIORITY_MULT[priority] * scale) / 10) * 10,
      xp: Math.round(tpl.xp * scale),
      params: {},
      machine: {},
      rt: { mistakes: 0 },
      ...made,
    };
  });
}

// True when the ticket's goal has been reached.
export function checkTicket(ticket, machine, rt) {
  const tpl = TPL[ticket.tpl];
  if (!tpl) return false;
  try {
    return !!tpl.check(ticket, machine, rt || {});
  } catch (e) {
    return false;
  }
}

export function templateKeysFor(careerId) {
  return Object.keys(TPL).filter((k) => TPL[k].career.includes(careerId));
}
