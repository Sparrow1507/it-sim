// Everyone who works in the office: named people plus background coworkers.
import NPC from './NPC';
import { NPCS, AMBIENT_NPCS } from '../../game/data/npcs';

export default function Staff() {
  return (
    <group>
      {NPCS.map((npc) => (
        <NPC key={npc.id} npc={npc} />
      ))}
      {AMBIENT_NPCS.map((npc) => (
        <NPC key={npc.id} npc={npc} named={false} />
      ))}
    </group>
  );
}
