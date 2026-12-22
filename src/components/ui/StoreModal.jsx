// The IT Store kiosk: skills, equipment and certification exams, paid from your bank balance.
import * as Icons from 'lucide-react';
import { useGame, setState, setUi, purchaseItem } from '../../game/store';
import { SKILL_ITEMS, EQUIPMENT_ITEMS, CERT_ITEMS } from '../../game/data/store-items';
import { formatRupees } from '../../game/format';
import { Modal, Button, Bar } from './primitives';

const iconFor = (name) => Icons[name] || Icons.Cpu;

function ItemCard({ icon, title, description, benefits, footer, owned }) {
  const Icon = iconFor(icon);
  return (
    <div className={`store-card ${owned ? 'store-card-owned' : ''}`}>
      <div className="flex items-start gap-3">
        <div className="icon-box">
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-white/60">{description}</p>
        </div>
      </div>
      <ul className="mt-3 flex-1 space-y-1 text-xs text-white/70">
        {benefits.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
      <div className="mt-4">{footer}</div>
    </div>
  );
}

export default function StoreModal() {
  const tab = useGame((s) => s.storeTab);
  const bank = useGame((s) => s.bank);
  const skills = useGame((s) => s.skills);
  const equipment = useGame((s) => s.equipment);
  const certs = useGame((s) => s.certs);
  const level = useGame((s) => s.designationLevel);

  return (
    <Modal
      title="IT Store"
      subtitle="Invest your earnings in yourself. Everything you buy is saved."
      icon={Icons.Store}
      onClose={() => setUi('none')}
      width="max-w-4xl"
      footer={
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">Bank balance</span>
          <span className="text-lg font-bold text-emerald-300">{formatRupees(bank)}</span>
        </div>
      }
    >
      <div className="mb-5 flex gap-2">
        {[['skills', 'Skills'], ['equipment', 'Equipment'], ['certs', 'Certifications']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setState({ storeTab: id })} className={`tab-btn ${tab === id ? 'tab-btn-active' : ''}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'skills' && (
        <div className="grid gap-4 md:grid-cols-2">
          {SKILL_ITEMS.map((item) => {
            const lv = skills[item.id] || 0;
            const maxed = lv >= item.maxLevel;
            const price = item.base * (lv + 1);
            return (
              <ItemCard
                key={item.id}
                icon={item.icon}
                title={`${item.name} · Level ${lv}/${item.maxLevel}`}
                description={item.description}
                benefits={item.benefits}
                footer={
                  <div className="space-y-2">
                    <Bar value={lv} max={item.maxLevel} color="bg-cyan-300" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{maxed ? 'Max level' : formatRupees(price)}</span>
                      <Button small disabled={maxed || bank < price} onClick={() => purchaseItem(item.id)}>
                        {maxed ? 'Maxed' : bank < price ? 'Not enough money' : 'Upgrade'}
                      </Button>
                    </div>
                  </div>
                }
              />
            );
          })}
        </div>
      )}

      {tab === 'equipment' && (
        <div className="grid gap-4 md:grid-cols-2">
          {EQUIPMENT_ITEMS.map((item) => {
            const owned = !!equipment[item.id];
            return (
              <ItemCard
                key={item.id}
                icon={item.icon}
                title={item.name}
                description={item.description}
                benefits={item.benefits}
                owned={owned}
                footer={
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{owned ? 'Owned' : formatRupees(item.price)}</span>
                    <Button small disabled={owned || bank < item.price} onClick={() => purchaseItem(item.id)}>
                      {owned ? 'Owned ✓' : bank < item.price ? 'Not enough money' : 'Buy'}
                    </Button>
                  </div>
                }
              />
            );
          })}
        </div>
      )}

      {tab === 'certs' && (
        <>
          <p className="mb-4 text-sm text-white/65">Pay the exam fee, then answer 4 questions (3 correct to pass). Each certification adds 4% to your salary. Senior roles require them. If you fail, half the fee is refunded.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {CERT_ITEMS.map((item) => {
              const owned = certs.includes(item.id);
              const locked = level < item.minLevel;
              return (
                <ItemCard
                  key={item.id}
                  icon={item.icon}
                  title={item.name}
                  description={item.description}
                  benefits={['+4% monthly salary', 'Counts toward senior promotions', locked ? 'Unlocks after your first promotion' : 'Available now']}
                  owned={owned}
                  footer={
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{owned ? 'Certified' : `Exam fee ${formatRupees(item.price)}`}</span>
                      <Button small disabled={owned || locked || bank < item.price} onClick={() => purchaseItem(item.id)}>
                        {owned ? 'Passed ✓' : locked ? 'Locked' : bank < item.price ? 'Not enough money' : 'Take exam'}
                      </Button>
                    </div>
                  }
                />
              );
            })}
          </div>
        </>
      )}
    </Modal>
  );
}
