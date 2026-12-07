// TIDELAMP — input: mouse hover/click and keyboard.
// One job: turn pointer and key events into hotspot ids and commands.

// Hotspots checked first win when rects overlap (lamp before sea window).
export const HIT_PRIORITY = [
  'lamp', 'clockwork', 'cabinet', 'keeper',
  'oilcan', 'brasskey', 'stormglass', 'journal', 'window',
];

export function hotspotAt(hotspots, x, y) {
  for (const id of HIT_PRIORITY) {
    const hs = hotspots.find((h) => h.id === id);
    if (!hs) continue;
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs.id;
  }
  return null;
}

// Convert a mouse event on the canvas to stage coordinates (1280x720).
export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Inventory strip hit: returns the item id clicked, or null.
export function inventoryAt(game, x, y) {
  if (y < 674 || y > 708) return null;
  let sx = 16;
  for (const item of game.inv.items) {
    if (x >= sx && x <= sx + 150) return item.id;
    sx += 166;
  }
  return null;
}
