// Question banks. Used by quiz-style tickets, job interviews and certification exams.
const q = (prompt, options, answer, explain) => ({ prompt, options, answer, explain });

export const BANKS = {
  hr: [
    q('"Tell me about a mistake you made." What is the best way to answer?', ['Say you never make mistakes', 'Describe it, how you fixed it and what you learned', 'Blame a teammate'], 1, 'Interviewers look for ownership and learning, not perfection.'),
    q('Your manager gives you a task you do not understand. What do you do?', ['Guess and hope it works', 'Ask clarifying questions and confirm the expected result', 'Wait until someone notices'], 1, 'Clarifying early saves hours of rework.'),
    q('Two tasks are due at the same time. What is the professional move?', ['Silently miss one deadline', 'Tell your lead early and agree on priority', 'Work on the easier one only'], 1, 'Raising risks early is a core workplace skill.'),
    q('Why do companies ask freshers to document their work?', ['To waste time', 'So others can continue, audit and learn from it', 'Only for appraisals'], 1, 'Documentation makes work repeatable and traceable.'),
    q('A colleague takes credit for your fix in a meeting. Best response?', ['Shout at them in the meeting', 'Calmly add your part, then talk to them privately', 'Stop helping the team'], 1, 'Stay factual and professional; handle conflict privately first.'),
  ],
  triage: [
    q('CEO laptop cannot reach the VPN. Board meeting starts in 20 minutes.', ['Low', 'Medium', 'High', 'Critical'], 3, 'Executive impact plus a hard deadline makes this Critical.'),
    q('A printer shows a low toner warning, but it still prints.', ['Low', 'Medium', 'High', 'Critical'], 0, 'Still working, no business stop. Low priority.'),
    q('A new joiner cannot log in on their first day.', ['Low', 'Medium', 'High', 'Critical'], 2, 'One blocked user is High, not Critical.'),
    q('The shared finance drive is down for the whole finance team at month end.', ['Low', 'Medium', 'High', 'Critical'], 3, 'A whole team blocked during a business deadline is Critical.'),
    q('A user asks for a second monitor "whenever possible".', ['Low', 'Medium', 'High', 'Critical'], 0, 'A request with no deadline or business impact is Low.'),
    q('Email is slow for one user; everything else works.', ['Low', 'Medium', 'High', 'Critical'], 1, 'Degraded service for a single user is Medium.'),
    q('A user reports clicking a suspicious link and entering their password.', ['Low', 'Medium', 'High', 'Critical'], 3, 'A possible credential leak is a security incident: Critical.'),
  ],
  hardware: [
    q('A PC powers on, fans spin, but the screen stays black and it beeps repeatedly.', ['Reseat or replace the RAM', 'Reinstall the browser', 'Change the wallpaper'], 0, 'Beep codes with no display usually point to memory.'),
    q('A laptop only works when plugged in and dies when unplugged.', ['Faulty battery', 'Faulty keyboard', 'Wrong DNS server'], 0, 'No power without the charger means the battery cannot hold charge.'),
    q('A desktop is completely dead: no lights, no fans.', ['Check the power cable and power supply', 'Update the graphics driver', 'Clear the browser cache'], 0, 'Always check power first: cable, socket, power supply.'),
    q('A PC is very slow and the disk light is always on. Task Manager shows 98% memory use.', ['Add more RAM or close heavy apps', 'Replace the monitor', 'Change the mouse'], 0, 'When memory is full, Windows swaps to disk and everything slows down.'),
    q('The monitor says "No signal" but the PC is running.', ['Check the video cable and input source', 'Format the hard disk', 'Replace the CPU'], 0, 'Start with the cheapest check: cable and input source.'),
    q('A laptop gets very hot and shuts down during video calls.', ['Clean the vents and fan, check for dust', 'Uninstall the calendar app', 'Disable Wi-Fi'], 0, 'Overheating shutdowns are usually airflow problems.'),
  ],
  eventlog: [
    q('Security log shows many Event ID 4625 entries for one account in a minute.', ['Normal sign-ins', 'Repeated failed logons: possible password guessing', 'A disk failure'], 1, '4625 is a failed logon. Many in a row suggests a brute-force attempt or a stale saved password.'),
    q('A server restarted and the System log shows "Kernel-Power 41".', ['It was shut down cleanly', 'It lost power or crashed without a clean shutdown', 'A user changed the wallpaper'], 1, 'Kernel-Power 41 means the system rebooted without shutting down cleanly.'),
    q('A service fails with "The service did not start due to a logon failure".', ['The service account password is wrong or expired', 'The disk is full', 'The network cable is unplugged'], 0, 'Services run under accounts. A changed password breaks the service logon.'),
    q('Drive C: on a server shows 0 bytes free and apps are crashing.', ['Free space: clear temp files and old logs, then find the growth', 'Reboot again and again', 'Disable the firewall'], 0, 'Fix the symptom safely, then find what is filling the disk.'),
    q('Which is the safest way to give a user extra rights for one task?', ['Add them to Administrators permanently', 'Grant the minimum rights needed, and remove them afterwards', 'Share the admin password'], 1, 'Least privilege: only what is needed, only for as long as needed.'),
    q('Before installing patches on a production server, what comes first?', ['Take a backup or snapshot and get change approval', 'Install during peak hours', 'Skip testing to save time'], 0, 'Backups and change approval protect you when a patch goes wrong.'),
  ],
  subnet: [
    q('How many usable host addresses does a /24 network have?', ['254', '256', '128', '1024'], 0, '256 addresses minus the network and broadcast addresses = 254.'),
    q('Which of these is a private IP address?', ['8.8.8.8', '192.168.10.25', '172.217.3.110', '1.1.1.1'], 1, 'Private ranges: 10.x.x.x, 172.16-31.x.x and 192.168.x.x.'),
    q('A PC has IP 192.168.5.20/24. Which gateway can it reach directly?', ['192.168.6.1', '192.168.5.1', '10.0.0.1', '192.168.50.1'], 1, 'With /24, the first three numbers must match.'),
    q('What does DHCP do?', ['Translates names to IP addresses', 'Hands out IP settings automatically', 'Encrypts web traffic', 'Blocks viruses'], 1, 'DHCP gives devices an IP, mask, gateway and DNS automatically.'),
    q('What does DNS do?', ['Translates names like intranet.corp.local into IP addresses', 'Gives out IP addresses', 'Connects cables', 'Measures speed'], 0, 'DNS is the phone book of the network.'),
    q('An address starting with 169.254 means…', ['The PC has a public IP', 'The PC could not reach a DHCP server', 'The PC is a router', 'The PC is on Wi-Fi'], 1, 'That is an APIPA address: Windows assigned it because DHCP did not answer.'),
    q('Which device forwards traffic between different networks?', ['Switch', 'Router', 'Patch panel', 'Monitor'], 1, 'Switches connect devices inside a network; routers connect networks.'),
    q('What is a VLAN used for?', ['Splitting one switch into separate logical networks', 'Boosting Wi-Fi signal', 'Storing backups', 'Cooling the server room'], 0, 'VLANs separate traffic, for example Finance from Staff.'),
  ],
  email: [
    q('A customer writes: "My parcel is 5 days late and nobody replies! Refund now!" Best first reply?', ['Refund immediately without checking', 'Apologize, share the tracking status and explain next steps', 'Ignore it until tomorrow'], 1, 'Acknowledge, apologize, give facts and next steps.'),
    q('What must you verify before changing a customer\'s bank details?', ['Their favourite colour', 'Their identity, using the approved verification steps', 'Nothing, just do it quickly'], 1, 'Identity checks stop fraud. Always follow the SOP.'),
    q('A customer asks something you do not know. What do you write?', ['Make up an answer', 'Say you will check with the right team and give a time for the update', 'Close the ticket'], 1, 'Honesty plus a clear follow-up time builds trust.'),
    q('Which subject line is most professional?', ['URGENT!!!! READ NOW', 'Update on your order #48213: new delivery date', 'hi'], 1, 'Clear, specific and calm subject lines get read.'),
    q('A customer is rude in an email. How should your reply sound?', ['Equally rude', 'Calm, polite and focused on the solution', 'Sarcastic'], 1, 'Stay professional. The goal is to solve the problem.'),
    q('You promised an update by 3 PM but have no news. What do you do?', ['Stay silent', 'Send a short update at 3 PM saying you are still working on it', 'Wait until the customer complains'], 1, 'A "no news yet" update still keeps the promise.'),
  ],
  sla: [
    q('What is an SLA?', ['A promise about how fast and how well a service is delivered', 'A type of spreadsheet', 'A salary slip'], 0, 'SLA = Service Level Agreement, for example "reply within 4 hours".'),
    q('You have 3 requests: one breaches SLA in 10 minutes, two are due tomorrow. What first?', ['The easiest one', 'The one closest to breaching', 'Whichever is newest'], 1, 'Work the request closest to its deadline first.'),
    q('Your target is 40 records per day at 98% accuracy. You did 55 with many errors. Result?', ['Great, more is better', 'Poor: quality targets matter as much as speed', 'It does not matter'], 1, 'Wrong records create rework for other teams.'),
    q('You find the SOP step is wrong or outdated. What do you do?', ['Ignore the SOP from now on', 'Follow it for now and report the issue to your team lead', 'Quietly change the process yourself'], 1, 'Processes change through the proper channel so everyone stays consistent.'),
    q('What is the best way to avoid data-entry mistakes?', ['Type faster', 'Re-check key fields against the source before saving', 'Skip optional fields'], 1, 'A quick second look catches most errors.'),
  ],
};

// Which banks belong to each career (used for interviews).
export const ROLE_BANKS = {
  support: ['triage', 'hardware'],
  system: ['eventlog', 'hardware'],
  network: ['subnet'],
  process: ['email', 'sla'],
};

function shuffle(list) {
  const c = [...list];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

// Picks n random questions from the given banks.
export function pickQuestions(bankNames, n) {
  const pool = bankNames.flatMap((b) => BANKS[b] || []);
  return shuffle(pool)
    .slice(0, n)
    .map((item) => ({ ...item, options: [...item.options] }));
}
