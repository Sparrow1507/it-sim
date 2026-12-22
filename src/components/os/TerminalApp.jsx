// Command Prompt / Terminal app. Type real Windows-style commands; the game checks your progress.
import { useEffect, useRef, useState } from 'react';
import { runTerminal } from '../../game/store';
import { playSound } from '../../game/systems/audio';

const INTRO = [
  { t: 'Microsoft Windows [Version 10.0.26100.1742]', c: 'text-white/80' },
  { t: '(c) Microsoft Corporation. All rights reserved.', c: 'text-white/60' },
  { t: '' },
  { t: 'Type help to see the supported commands.', c: 'text-cyan-200' },
];

function lineClass(text) {
  if (/reply from|completed successfully|ok\.|renewed|released|complete\.|SUCCESS|RUNNING|Successfully|Connected /i.test(text)) return 'text-emerald-300';
  if (/not recognized|could not|timed out|unreachable|failed|incorrect|does not|not valid|not exist|must|cannot|error|policy|Usage|disconnected|STOPPED|no such|can't find/i.test(text))
    return 'text-rose-300';
  return 'text-white/85';
}

export default function TerminalApp() {
  const [lines, setLines] = useState(INTRO);
  const [value, setValue] = useState('');
  const history = useRef([]);
  const histIndex = useRef(-1);
  const scroller = useRef(null);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [lines]);

  const submit = (e) => {
    e.preventDefault();
    const cmd = value;
    setValue('');
    if (!cmd.trim()) return;
    history.current.push(cmd);
    histIndex.current = -1;
    const res = runTerminal(cmd);
    if (res.clear) {
      setLines([]);
      return;
    }
    setLines((prev) => [
      ...prev,
      { t: `C:\\Users\\employee> ${cmd}`, c: 'text-white' },
      ...res.lines.map((t) => ({ t, c: lineClass(t) })),
    ]);
  };

  const onKeyDown = (e) => {
    if (e.key.length === 1 || e.key === 'Backspace') playSound('key');
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.current.length === 0) return;
      histIndex.current = Math.min(history.current.length - 1, histIndex.current + 1);
      setValue(history.current[history.current.length - 1 - histIndex.current]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      histIndex.current = Math.max(-1, histIndex.current - 1);
      setValue(histIndex.current === -1 ? '' : history.current[history.current.length - 1 - histIndex.current]);
    }
  };

  return (
    <div className="flex h-full min-h-[300px] flex-col bg-[#0c0c0c] font-mono text-[13px]">
      <div ref={scroller} className="flex-1 overflow-y-auto p-3" onClick={() => document.getElementById('term-input')?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap leading-relaxed ${l.c || 'text-white/85'}`}>
            {l.t}
          </div>
        ))}
        <form onSubmit={submit} className="flex">
          <span className="text-white/90">C:\Users\employee&gt;&nbsp;</span>
          <input
            id="term-input"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            className="flex-1 bg-transparent text-white outline-none"
            spellCheck={false}
            autoComplete="off"
            aria-label="Terminal input"
          />
        </form>
      </div>
    </div>
  );
}
