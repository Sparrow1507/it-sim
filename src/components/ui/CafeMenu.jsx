// The cafeteria counter: order food or a drink. You then see yourself eat or drink it.
import * as Icons from 'lucide-react';
import { useGame, setUi, buyFood } from '../../game/store';
import { FOOD_ITEMS } from '../../game/data/store-items';
import { formatRupees } from '../../game/format';
import { Modal, Button } from './primitives';

export default function CafeMenu() {
  const bank = useGame((s) => s.bank);
  const energy = useGame((s) => s.energy);
  const minutes = useGame((s) => s.minutes);
  const lunch = minutes >= 12 * 60 + 30 && minutes < 13 * 60 + 30;

  return (
    <Modal
      title="Cafeteria"
      subtitle={lunch ? 'Lunch hour. A proper meal keeps you going all afternoon.' : 'Farhan is at the counter. Food and drinks restore energy.'}
      icon={Icons.Coffee}
      onClose={() => setUi('none')}
      width="max-w-2xl"
      footer={
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">Energy {Math.round(energy)}% · Bank {formatRupees(bank)}</span>
          <Button variant="ghost" small onClick={() => setUi('none')}>
            Leave counter
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {FOOD_ITEMS.map((f) => {
          const Icon = Icons[f.icon] || Icons.Coffee;
          return (
            <div key={f.id} className="store-card !flex-row items-center gap-3">
              <div className="icon-box" style={{ color: f.color }}>
                <Icon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{f.name}</p>
                <p className="text-xs text-white/60">
                  +{f.energy} energy{f.happy ? ` · +${f.happy} happiness` : ''}
                </p>
              </div>
              <Button small disabled={bank < f.price} onClick={() => buyFood(f.id)}>
                {formatRupees(f.price)}
              </Button>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
