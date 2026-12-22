// A shared, mutable "live" object for things that change every frame.
// We keep it OUTSIDE React state on purpose: updating React every frame would be slow.
export const live = {
  x: 0,
  z: 0,
  yaw: 0,
  // Seconds since the current short animation (drink, wash, sit...) started.
  actionT: 0,
  // Filled by each named person every frame so the player can find them for "Press E".
  npcs: {},
};
