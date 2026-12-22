// Random workplace events. One or two appear each day while you walk around on shift.
// effects: performance, reputation, energy, happiness, money, xp
export const EVENTS = [
  {
    id: 'prod',
    from: 'Vikram Rao, Technical Lead',
    title: 'Urgent production issue',
    text: 'A client-facing server is throwing errors. Vikram asks if you can help collect logs right now.',
    choices: [
      { label: 'Help immediately and tell your manager', result: 'You collected the logs fast. Vikram noticed.', effects: { performance: 4, reputation: 4, energy: -10, xp: 15 } },
      { label: 'Finish your current step, then help', result: 'A sensible trade-off. The issue was fixed a little later.', effects: { performance: 1, reputation: 1, energy: -5, xp: 8 } },
      { label: 'Say it is not your job', result: 'The team struggled without you. That was remembered.', effects: { performance: -4, reputation: -5 } },
    ],
  },
  {
    id: 'escalation',
    from: 'Neha Kapoor, Project Manager',
    title: 'Client escalation',
    text: 'A client complains that yesterday\'s request was closed without a proper update. Neha asks what happened.',
    choices: [
      { label: 'Own it, send a clear update and apologize', result: 'The client calmed down. Ownership builds trust.', effects: { performance: 3, reputation: 4, happiness: -2, xp: 12 } },
      { label: 'Explain the facts and ask Neha how to reply', result: 'Neha helped you word the reply. Good teamwork.', effects: { performance: 2, reputation: 2, xp: 8 } },
      { label: 'Blame the client for not reading', result: 'Neha had to fix the relationship herself.', effects: { performance: -5, reputation: -5 } },
    ],
  },
  {
    id: 'extra',
    from: 'Ananya Iyer, Team Manager',
    title: 'Extra work request',
    text: 'Ananya asks if you can document today\'s fixes in the team wiki before you leave.',
    choices: [
      { label: 'Yes, I will write it up', result: 'Your notes will save the next person an hour.', effects: { performance: 3, reputation: 2, energy: -8, xp: 12 } },
      { label: 'Yes, but tomorrow morning when I am fresh', result: 'Ananya agreed. Setting clear expectations is fine.', effects: { performance: 1, xp: 5 } },
      { label: 'No, documentation is boring', result: 'Ananya was not impressed.', effects: { performance: -3, reputation: -2 } },
    ],
  },
  {
    id: 'help',
    from: 'Rohan Das, Junior Engineer',
    title: 'A colleague needs help',
    text: 'Rohan is stuck on a ticket and looks stressed. He asks if you have five minutes.',
    choices: [
      { label: 'Sit with him and work through it', result: 'You solved it together and both learned something.', effects: { reputation: 4, happiness: 3, energy: -6, xp: 10 } },
      { label: 'Point him to the right wiki page', result: 'Quick and useful. He figured it out.', effects: { reputation: 2, xp: 4 } },
      { label: 'Tell him you are too busy', result: 'He asked someone else.', effects: { reputation: -3 } },
    ],
  },
  {
    id: 'praise',
    from: 'Ananya Iyer, Team Manager',
    title: 'Team appreciation',
    text: 'In the team chat, Ananya thanks you for the clean ticket notes this week and offers a small spot bonus.',
    choices: [
      { label: 'Thank her and credit the team too', result: 'Sharing credit made the whole team smile.', effects: { happiness: 6, reputation: 3, money: 500 } },
      { label: 'Accept the bonus quietly', result: 'A nice surprise in your account.', effects: { happiness: 4, money: 500 } },
    ],
  },
  {
    id: 'phish',
    from: 'Unknown sender',
    title: 'Suspicious email',
    text: '"Your mailbox is full. Click here and enter your password to keep your account." The sender address looks odd.',
    choices: [
      { label: 'Report it to the security team and delete it', result: 'Correct. It was a phishing test, and you passed.', effects: { performance: 4, reputation: 3, xp: 12 } },
      { label: 'Ignore it', result: 'Safe for you, but nobody else was warned.', effects: { performance: 0 } },
      { label: 'Click the link to check', result: 'It was a phishing test. You must retake security training.', effects: { performance: -6, reputation: -3, energy: -5 } },
    ],
  },
  {
    id: 'deadline',
    from: 'Neha Kapoor, Project Manager',
    title: 'Deadline moved up',
    text: 'The client demo is now tomorrow morning. Neha asks whether your part will be ready.',
    choices: [
      { label: 'Give an honest status and what you need', result: 'Neha re-planned around the facts. No surprises.', effects: { performance: 3, reputation: 3, xp: 10 } },
      { label: 'Promise everything will be fine', result: 'You had to rush, and it showed.', effects: { performance: -2, energy: -10 } },
    ],
  },
];

export const getEvent = (id) => EVENTS.find((e) => e.id === id) || null;
