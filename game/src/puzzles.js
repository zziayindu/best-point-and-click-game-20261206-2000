// TIDELAMP — puzzles: story-order progress and the night clock.
// One job: decide whether an action advances the story, and count the night.

import { NIGHT_HOURS, WRONG_USE, FAIL_TIPS } from './config.js';
import { freshMemory } from './dialogue.js';
import { freshInventory, takeItem, hasItem } from './inventory.js';

export const STEPS = ['oil', 'wind', 'align', 'light'];

export function freshGame() {
  return {
    screen: 'title', // title | lamp | journal | settle
    mem: freshMemory(),
    inv: freshInventory(),
    hoursLeft: NIGHT_HOURS,
    stepsDone: 0,
    cluesFound: 1,
    banner: '',
    bannerUntil: 0,
    dialogue: '',
    journalOpen: false,
    journalFound: new Set(['order']),
    won: false,
    failCause: '',
    failTip: '',
    actions: 0,
  };
}

function spendHour(game) {
  game.hoursLeft -= 1;
  game.actions += 1;
}

function setBanner(game, text) {
  game.banner = text;
  game.bannerUntil = Date.now() + 2600;
}

export function bannerActive(game) {
  return game.banner !== '' && Date.now() < game.bannerUntil;
}

// Use the selected inventory item (or bare hands) on a hotspot.
// Returns a result object the main loop turns into feedback.
export function useOn(game, hotspotId) {
  const mem = game.mem;
  const inv = game.inv;
  const sel = inv.selected;

  // Taking the two objects.
  if (hotspotId === 'oilcan') {
    if (mem.oilTaken) return { ok: false, say: 'You already hold the oil can.' };
    takeItem(inv, 'oilcan');
    mem.oilTaken = true;
    spendHour(game);
    setBanner(game, 'TOOK THE OIL CAN — half full, it sloshes');
    return { ok: true, say: 'You lift the dented oil can. Half full — enough for one lamp.', sound: 'take' };
  }
  if (hotspotId === 'brasskey') {
    if (mem.keyTaken) return { ok: false, say: 'You already hold the brass key.' };
    takeItem(inv, 'brasskey');
    mem.keyTaken = true;
    spendHour(game);
    setBanner(game, 'TOOK THE BRASS KEY — worn smooth by forty winters');
    return { ok: true, say: 'The brass key comes off its hook, warm from the lamp room.', sound: 'take' };
  }

  // Talking to Bram costs no night — talk is free, work costs hours.
  if (hotspotId === 'keeper') {
    mem.metBram = true;
    return { ok: true, say: null, talk: true, sound: 'click' };
  }
  if (hotspotId === 'journal') {
    game.screen = 'journal';
    game.journalOpen = true;
    return { ok: true, say: 'The journal lies open. Its clues are yours now.', sound: 'click' };
  }
  if (hotspotId === 'stormglass') {
    spendHour(game);
    game.mem.stormWarned = true;
    return { ok: true, say: 'The storm glass is cloudy at the bottom. A gale is coming, but not yet.', sound: 'click' };
  }
  if (hotspotId === 'window') {
    // Looking out to sea takes time — dawdling can lose the night.
    spendHour(game);
    return { ok: true, say: 'Black water, and far out, the red buoy blinking. The Marrow is due before dawn.', sound: 'click' };
  }
  if (hotspotId === 'cabinet') {
    spendHour(game);
    return { ok: true, say: 'Spare lenses, wrapped in cloth. Nothing tonight needs a spare.', sound: 'click' };
  }

  // The four story-order steps. Each needs the right item at the right time.
  if (hotspotId === 'lamp') {
    if (mem.lampLit) return { ok: false, say: 'The lamp already burns bright. Leave her be.' };
    // The oil can works when selected — or when it is simply the one you hold.
    const hasOil = sel === 'oilcan' || (sel === null && hasItem(inv, 'oilcan'));
    if (!hasOil) {
      return { ok: false, say: WRONG_USE.lamp, sound: 'fail' };
    }
    if (mem.lampOiled) return { ok: false, say: 'The wick is already oiled and waiting.' };
    mem.lampOiled = true;
    game.stepsDone += 1;
    spendHour(game);
    inv.selected = null;
    setBanner(game, 'LAMP OILED — the wick drinks the oil');
    return { ok: true, say: 'You tip the can. The wick drinks the oil, dark and slow. One job done.', sound: 'success' };
  }

  if (hotspotId === 'clockwork') {
    if (mem.clockWound) return { ok: false, say: 'The clockwork already ticks, steady as a heart.' };
    if (!mem.lampOiled) {
      return { ok: false, say: 'The gears will not turn — Bram said it plainly: the clockwork only turns after the lamp is oiled.', sound: 'fail' };
    }
    if (sel !== 'brasskey' && !(sel === null && hasItem(inv, 'brasskey'))) {
      return { ok: false, say: WRONG_USE.clockwork, sound: 'fail' };
    }
    mem.clockWound = true;
    game.stepsDone += 1;
    spendHour(game);
    inv.selected = null;
    setBanner(game, 'CLOCKWORK WOUND — the gears tick, steady as a heart');
    return { ok: true, say: 'You turn the key slow. The gears wake, one by one, and the lamp room begins to tick.', sound: 'success' };
  }

  if (hotspotId === 'lamp' || hotspotId === 'lens') return { ok: false, say: '' };

  return { ok: false, say: 'Nothing happens.' };
}

// Keep the journal's found-set in step with what the player has done.
export function refreshJournal(game) {
  const mem = game.mem;
  if (mem.metBram) game.journalFound.add('marrow');
  if (mem.stormWarned) game.journalFound.add('storm');
  if (mem.clockWound) game.journalFound.add('buoy');
  game.cluesFound = game.journalFound.size;
}

// Align the lens: a bare-hand step, allowed only after the clockwork ticks.
export function alignLens(game) {
  const mem = game.mem;
  if (mem.lensAligned) return { ok: false, say: 'The beam already sits on the red buoy.' };
  if (!mem.clockWound) {
    return { ok: false, say: 'The lens will not move while the clockwork sleeps. Wind it first.', sound: 'fail' };
  }
  mem.lensAligned = true;
  game.stepsDone += 1;
  spendHour(game);
  setBanner(game, 'LENS ALIGNED — the beam sits on the RED buoy');
  return { ok: true, say: 'You swing the lens around until the beam finds the red buoy. Deep channel home.', sound: 'success' };
}

// Light the lamp: the final step.
export function lightLamp(game) {
  const mem = game.mem;
  if (mem.lampLit) return { ok: false, say: 'She already burns.' };
  if (!mem.lensAligned) {
    return { ok: false, say: 'Not yet — align the lens to the red buoy first, or the light will point at the sandbar.', sound: 'fail' };
  }
  mem.lampLit = true;
  game.stepsDone += 1;
  spendHour(game);
  game.won = true;
  game.screen = 'settle';
  setBanner(game, 'THE LAMP IS LIT — the Marrow is safe');
  return { ok: true, say: 'The wick catches. Light pours out over the black water — and far out, the Marrow answers with her horn.', sound: 'bell' };
}

// Has dawn arrived with the lamp unlit? Name the cause and the fix.
export function checkDawn(game) {
  if (game.won || game.screen === 'settle') return false;
  if (game.hoursLeft > 0) return false;
  game.screen = 'settle';
  game.won = false;
  if (!game.mem.lampOiled) {
    game.failCause = 'DAWN CAME — the lamp was never oiled';
    game.failTip = FAIL_TIPS.lamp;
  } else if (!game.mem.clockWound) {
    game.failCause = 'DAWN CAME — the clockwork never ticked';
    game.failTip = FAIL_TIPS.clockwork;
  } else if (!game.mem.lensAligned) {
    game.failCause = 'DAWN CAME — the lens never found the red buoy';
    game.failTip = FAIL_TIPS.align;
  } else {
    game.failCause = 'DAWN CAME — the lamp was never lit';
    game.failTip = FAIL_TIPS.default;
  }
  return true;
}

export function score(game) {
  const stepPoints = game.stepsDone * 250;
  const cluePoints = game.cluesFound * 100;
  const nightPoints = game.won ? game.hoursLeft * 50 : 0;
  return {
    steps: stepPoints,
    clues: cluePoints,
    night: nightPoints,
    total: stepPoints + cluePoints + nightPoints,
  };
}

export function hasItemNow(game, id) {
  return hasItem(game.inv, id);
}
