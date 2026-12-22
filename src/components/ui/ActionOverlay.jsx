// Shown during short first-person animations: a caption, a progress bar, and (for washing)
// a splash of water on the "camera".
import { useGame } from '../../game/store';

const CAPTION = {
  sit: () => 'Sitting down at your desk…',
  drink: (d) => `Drinking ${d.name || 'your drink'}…`,
  eat: (d) => `Eating ${d.name || 'your food'}…`,
  wash: () => 'Washing your face…',
};

export default function ActionOverlay() {
  const action = useGame((s) => s.action);
  if (!action) return null;
  const text = (CAPTION[action.type] || (() => ''))(action.data || {});
  return (
    <div className="pointer-events-none fixed inset-0 z-30">
      {action.type === 'wash' && (
        <>
          <div className="water-splash" style={{ animationDelay: '1.85s' }} />
          <div className="water-splash" style={{ animationDelay: '3.5s' }} />
        </>
      )}
      <div className="absolute bottom-10 left-1/2 w-72 -translate-x-1/2 rounded-2xl bg-black/65 px-5 py-3 text-center backdrop-blur">
        <p className="text-sm text-white/90">{text}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="action-progress h-full rounded-full bg-gradient-to-r from-cyan-300 to-pink-400" style={{ animationDuration: `${action.duration}s` }} />
        </div>
      </div>
    </div>
  );
}
