// Decides what happens when the player presses E on something.
// One place for all interactions keeps the system consistent.
import { getState, setState, openWorkstation, managerAssign, promoteIfEligible, standupBonus, startAction, drinkWater, notify } from '../store';
import { getDialogue, meetingLines, serverLines } from '../data/npcs';

// Actions that run after a dialogue finishes (for example, receiving your first tickets).
const DIALOGUE_ACTIONS = {
  assign: () => managerAssign(),
  review: () => promoteIfEligible(),
  standup: () => standupBonus(),
  openCafe: () => setState({ uiMode: 'cafe' }),
  receptionVisit: () => {
    const s = getState();
    setState({ flags: { ...s.flags, metReception: true } });
  },
};

export function openDialogue(d) {
  setState({ uiMode: 'dialogue', dialogue: { ...d } });
}

export function finishDialogue() {
  const s = getState();
  const action = s.dialogue ? s.dialogue.action : null;
  setState({ uiMode: 'none', dialogue: null });
  if (action && DIALOGUE_ACTIONS[action]) DIALOGUE_ACTIONS[action]();
}

export function runInteraction(id) {
  const s = getState();
  switch (id) {
    case 'biometric':
      setState({ uiMode: 'bio' });
      return;
    case 'workstation':
      openWorkstation();
      return;
    case 'cafe':
      setState({ uiMode: 'cafe' });
      return;
    case 'water':
      drinkWater();
      return;
    case 'wash':
      startAction('wash');
      return;
    case 'kiosk':
      setState({ uiMode: 'store', storeTab: 'skills' });
      return;
    case 'career-board':
      setState({ uiMode: 'profile' });
      return;
    case 'meeting':
      openDialogue(meetingLines(s));
      return;
    case 'server':
      openDialogue(serverLines());
      return;
    case 'exit':
      setState({ uiMode: 'leave' });
      return;
    default:
      break;
  }
  if (id.startsWith('npc:')) {
    const d = getDialogue(id.slice(4), s);
    if (d) openDialogue(d);
    else notify('Nothing to say right now.', 'info');
  }
}
