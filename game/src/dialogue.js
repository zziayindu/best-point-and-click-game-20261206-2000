// TIDELAMP — dialogue: Bram's lines and the NPC memory flags.
// One job: decide what Bram says, given what the player has done.

import { BRAM_LINES } from './config.js';

// Memory flags Bram tracks. He remembers every step.
export function freshMemory() {
  return {
    metBram: false,
    stormWarned: false,
    oilTaken: false,
    keyTaken: false,
    lampOiled: false,
    clockWound: false,
    lensAligned: false,
    lampLit: false,
  };
}

// Pick Bram's current line from the memory flags.
export function bramLine(mem, hoursLeft) {
  if (mem.lampLit) return BRAM_LINES.lit;
  if (mem.lensAligned) return BRAM_LINES.aligned;
  if (mem.clockWound) return BRAM_LINES.wound;
  if (mem.keyTaken && !mem.lampOiled) return BRAM_LINES.hasKey;
  if (mem.lampOiled) return BRAM_LINES.oiled;
  if (mem.oilTaken) return BRAM_LINES.hasOil;
  if (hoursLeft <= 3) return BRAM_LINES.dawnNear;
  if (mem.stormWarned) return BRAM_LINES.stormWarned;
  return BRAM_LINES.start;
}

// The one-time storm warning. Returns the line, or null if already warned.
export function stormWarning(mem) {
  if (mem.stormWarned) return null;
  mem.stormWarned = true;
  return BRAM_LINES.stormWarned;
}

// Short reaction lines for ordinary clicks that are not puzzle steps.
export function lookLine(hotspotId) {
  const lines = {
    window: 'Black water all the way to the horizon. Somewhere out there, the Marrow.',
    stormglass: 'Cloudy at the bottom. A gale is coming — but not yet.',
    cabinet: 'Spare lenses, wrapped in cloth. Nothing tonight needs a spare.',
  };
  return lines[hotspotId] || null;
}
