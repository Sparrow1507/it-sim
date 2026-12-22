// Simple 2D collision: the player is a circle, walls and furniture are rectangles (AABB).
// Returns a corrected position that never overlaps a rectangle.

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function collideCircle(x, z, radius, boxes) {
  let px = x;
  let pz = z;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      const cx = clamp(px, b.minX, b.maxX);
      const cz = clamp(pz, b.minZ, b.maxZ);
      const dx = px - cx;
      const dz = pz - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < radius * radius) {
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          const push = (radius - d) / d;
          px += dx * push;
          pz += dz * push;
        } else {
          // Centre is inside the box: push out through the nearest side.
          const left = px - b.minX;
          const right = b.maxX - px;
          const down = pz - b.minZ;
          const up = b.maxZ - pz;
          const m = Math.min(left, right, down, up);
          if (m === left) px = b.minX - radius;
          else if (m === right) px = b.maxX + radius;
          else if (m === down) pz = b.minZ - radius;
          else pz = b.maxZ + radius;
        }
      }
    }
  }
  return { x: px, z: pz };
}
