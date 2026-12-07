// TIDELAMP — seeded random numbers, deterministic per seed.
// One job: give the scene stable stars, fireflies and sea sparkle.

export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build a fixed scatter of points inside a rectangle, stable for a seed.
export function scatter(seed, count, x, y, w, h) {
  const rng = makeRng(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({
      x: x + rng() * w,
      y: y + rng() * h,
      r: 0.6 + rng() * 1.6,
      tw: rng() * Math.PI * 2,
    });
  }
  return points;
}
