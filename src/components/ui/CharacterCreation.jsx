// Step 1 of a new game: name and appearance.
import { useGame, setDraft, setDraftLook, setScreen } from '../../game/store';
import { LOOK_PRESETS, HAIR_STYLES, TOP_TYPES, TOP_COLORS } from '../../game/data/looks';
import CharacterPreview from '../3d/CharacterPreview';
import { ScreenShell, Button } from './primitives';

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} className={`chip-option ${active ? 'chip-option-active' : ''}`}>
      {children}
    </button>
  );
}

export default function CharacterCreation() {
  const draft = useGame((s) => s.draft);
  const look = draft.look;
  const nameOk = draft.name.trim().length >= 2;

  return (
    <ScreenShell
      title="Create your character"
      subtitle="Pick a look that feels like you. Everyone starts as a fresher, so there is no wrong choice."
      step={1}
      total={4}
      onBack={() => setScreen('menu')}
      footer={
        <Button disabled={!nameOk} onClick={() => setScreen('company')}>
          Continue to companies
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="glass rounded-2xl p-5">
          <CharacterPreview look={look} height={360} />
          <label className="mt-4 block text-xs uppercase tracking-widest text-white/60" htmlFor="char-name">
            Character name
          </label>
          <input
            id="char-name"
            value={draft.name}
            maxLength={24}
            onChange={(e) => setDraft({ name: e.target.value })}
            placeholder="e.g. Alex Carter"
            className="field mt-2"
          />
          <p className="mt-2 text-xs text-white/45">{nameOk ? 'Looks good!' : 'Enter at least 2 characters.'}</p>
        </div>

        <div className="glass space-y-6 rounded-2xl p-5">
          <div>
            <h3 className="mb-3 text-sm font-semibold">Presets</h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {LOOK_PRESETS.map((p) => {
                const active = JSON.stringify(look) === JSON.stringify(p.look);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDraft({ look: { ...p.look } })}
                    className={`preset-card ${active ? 'preset-card-active' : ''}`}
                  >
                    <span className="preset-dot" style={{ background: p.look.topColor }} />
                    <span className="font-medium">{p.label}</span>
                    <span className="text-xs text-white/55">{p.subtitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">Hair style</h3>
            <div className="flex flex-wrap gap-2">
              {HAIR_STYLES.map((h) => (
                <Chip key={h.id} active={look.hairStyle === h.id} onClick={() => setDraftLook({ hairStyle: h.id })}>
                  {h.label}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">Clothing</h3>
            <div className="flex flex-wrap gap-2">
              {TOP_TYPES.map((t) => (
                <Chip key={t.id} active={look.top === t.id} onClick={() => setDraftLook({ top: t.id })}>
                  {t.label}
                </Chip>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Clothing colour ${c}`}
                  onClick={() => setDraftLook({ topColor: c })}
                  className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${look.topColor === c ? 'border-white' : 'border-transparent'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </ScreenShell>
  );
}
