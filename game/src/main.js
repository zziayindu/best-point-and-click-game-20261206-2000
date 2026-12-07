// TIDELAMP — main loop and state machine.
// One job: own the game state, route input, and draw the right screen.

import { HOTSPOTS, FAIL_TIPS } from './config.js';
import { bramLine } from './dialogue.js';
import { selectItem } from './inventory.js';
import {
  freshGame, useOn, alignLens, lightLamp, checkDawn,
  refreshJournal, score,
} from './puzzles.js';
import { renderScene, SCENE_TOP, SCENE_BOTTOM } from './renderScene.js';
import {
  drawTopBar, drawBanner, drawDialogueBar, drawInventory, drawTitleScreen,
} from './renderHud.js';
import { renderJournal } from './renderJournal.js';
import { renderSettle } from './renderSettle.js';
import { hotspotAt, stagePoint, inventoryAt } from './input.js';
import {
  playClick, playTake, playSuccess, playFail, playBell, toggleMute,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let game = freshGame();
let hoverId = null;
let focusIndex = -1;
let shotReady = false;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || params.get('scene') || '';
const seed = Number(params.get('seed') || '7');

function playSound(kind) {
  if (kind === 'take') playTake();
  else if (kind === 'success') playSuccess();
  else if (kind === 'fail') playFail();
  else if (kind === 'bell') playBell();
  else playClick();
}

function refreshDialogue() {
  game.dialogue = bramLine(game.mem, game.hoursLeft);
  refreshJournal(game);
}

function say(text) {
  if (text) game.dialogue = text;
}

// Route a click on the lamp hotspot through the story order.
function lampClick() {
  const mem = game.mem;
  if (mem.lampLit) return { ok: false, say: 'The lamp already burns bright. Leave her be.' };
  if (!mem.lampOiled) return useOn(game, 'lamp');
  if (!mem.clockWound) {
    return { ok: false, say: 'The wick is oiled and waiting — but the clockwork has not ticked yet. Wind it with the brass key first.', sound: 'click' };
  }
  if (!mem.lensAligned) return alignLens(game);
  return lightLamp(game);
}

function activateHotspot(id) {
  if (!id || game.screen !== 'lamp') return;
  let result;
  if (id === 'lamp') result = lampClick();
  else result = useOn(game, id);
  if (result.talk) refreshDialogue();
  else if (result.say) say(result.say);
  if (result.sound) playSound(result.sound);
  if (result.ok) refreshDialogue();
  checkDawn(game);
  if (game.screen === 'settle') refreshDialogue();
}

function visibleHotspots() {
  return HOTSPOTS.filter((hs) => {
    if (hs.id === 'oilcan' && game.mem.oilTaken) return false;
    if (hs.id === 'brasskey' && game.mem.keyTaken) return false;
    return true;
  });
}

function cycleFocus(dir) {
  const list = visibleHotspots();
  if (list.length === 0) return;
  focusIndex = (focusIndex + dir + list.length) % list.length;
  hoverId = list[focusIndex].id;
}

function onClick(event) {
  const p = stagePoint(canvas, event);
  if (game.screen === 'title') {
    game.screen = 'lamp';
    refreshDialogue();
    playClick();
    return;
  }
  if (game.screen === 'settle') {
    game = freshGame();
    game.screen = 'lamp';
    refreshDialogue();
    playClick();
    return;
  }
  if (game.screen === 'journal') {
    game.screen = 'lamp';
    game.journalOpen = false;
    playClick();
    return;
  }
  // Inventory strip first.
  const itemId = inventoryAt(game, p.x, p.y);
  if (itemId) {
    if (selectItem(game.inv, itemId)) {
      const item = game.inv.items.find((it) => it.id === itemId);
      say(item.taken ? `${item.name} selected — now click a hotspot to use it.` : `${item.name} is not in your pack yet.`);
      playClick();
    }
    return;
  }
  if (p.y < SCENE_TOP || p.y > SCENE_BOTTOM) return;
  const id = hotspotAt(HOTSPOTS, p.x, p.y);
  activateHotspot(id);
}

function onMove(event) {
  const p = stagePoint(canvas, event);
  if (game.screen !== 'lamp') {
    hoverId = null;
    return;
  }
  hoverId = hotspotAt(HOTSPOTS, p.x, p.y);
}

function onKey(event) {
  const key = event.key;
  if (key === 'm' || key === 'M') {
    toggleMute();
    return;
  }
  if (game.screen === 'title' && (key === 'Enter' || key === ' ')) {
    game.screen = 'lamp';
    refreshDialogue();
    playClick();
    return;
  }
  if (game.screen === 'settle' && (key === 'Enter' || key === ' ')) {
    game = freshGame();
    game.screen = 'lamp';
    refreshDialogue();
    playClick();
    return;
  }
  if (key === 'Escape') {
    if (game.screen === 'journal') {
      game.screen = 'lamp';
      game.journalOpen = false;
      playClick();
    }
    return;
  }
  if (game.screen !== 'lamp') return;
  if (key === 'Tab') {
    event.preventDefault();
    cycleFocus(event.shiftKey ? -1 : 1);
    playClick();
    return;
  }
  if (key === 'Enter' && focusIndex >= 0) {
    const list = visibleHotspots();
    activateHotspot(list[focusIndex].id);
    return;
  }
  if (key === '1') {
    selectItem(game.inv, 'oilcan');
    playClick();
    return;
  }
  if (key === '2') {
    selectItem(game.inv, 'brasskey');
    playClick();
    return;
  }
  if (key === 'j' || key === 'J') {
    game.screen = 'journal';
    game.journalOpen = true;
    playClick();
  }
}

function draw(t) {
  ctx.clearRect(0, 0, 1280, 720);
  if (game.screen === 'title') {
    drawTitleScreen(ctx, game);
    return;
  }
  if (game.screen === 'settle') {
    renderSettle(ctx, game);
    return;
  }
  drawTopBar(ctx, game);
  const focusList = visibleHotspots();
  const focusId = focusIndex >= 0 && focusIndex < focusList.length ? focusList[focusIndex].id : null;
  renderScene(ctx, game, hoverId, focusId, t);
  drawBanner(ctx, game);
  drawDialogueBar(ctx, game, hoverId);
  drawInventory(ctx, game);
  if (game.screen === 'journal') renderJournal(ctx, game);
}

function loop(t) {
  draw(t);
  if (!shotReady) {
    shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(loop);
}

// Deterministic shot presets, so each screenshot is reproducible.
function applyShot() {
  if (!shot) return;
  game.screen = 'lamp';
  if (shot === 'start') {
    game.screen = 'title';
  } else if (shot === 'cover' || shot === 'play') {
    game.mem.oilTaken = true;
    game.mem.keyTaken = true;
    game.inv.items.find((it) => it.id === 'oilcan').taken = true;
    game.inv.items.find((it) => it.id === 'brasskey').taken = true;
    game.inv.selected = 'oilcan';
    game.hoursLeft = 10; // two takes cost two hours of night
    refreshDialogue();
  } else if (shot === 'use') {
    game.mem.oilTaken = true;
    game.mem.lampOiled = true;
    game.mem.keyTaken = true;
    game.inv.items.find((it) => it.id === 'oilcan').taken = true;
    game.inv.items.find((it) => it.id === 'brasskey').taken = true;
    game.stepsDone = 1;
    game.hoursLeft = 9; // take oil, take key, oil the lamp: three hours spent
    game.dialogue = 'You tip the can. The wick drinks the oil, dark and slow. One job done.';
    game.banner = 'LAMP OILED — the wick drinks the oil';
    game.bannerUntil = Date.now() + 60000;
    refreshJournal(game);
  } else if (shot === 'journal') {
    game.mem.metBram = true;
    game.mem.stormWarned = true;
    game.mem.oilTaken = true;
    game.mem.keyTaken = true;
    game.mem.lampOiled = true;
    game.mem.clockWound = true;
    game.inv.items.find((it) => it.id === 'oilcan').taken = true;
    game.inv.items.find((it) => it.id === 'brasskey').taken = true;
    game.stepsDone = 2;
    game.hoursLeft = 7;
    game.screen = 'journal';
    game.journalOpen = true;
    refreshDialogue();
    refreshJournal(game);
  } else if (shot === 'fail') {
    game.mem.oilTaken = true;
    game.hoursLeft = 0;
    game.won = false;
    game.failCause = 'DAWN CAME — the lamp was never oiled';
    game.failTip = FAIL_TIPS.lamp;
    game.screen = 'settle';
    refreshJournal(game);
  } else if (shot === 'settle' || shot === 'end') {
    game.mem.oilTaken = true;
    game.mem.keyTaken = true;
    game.mem.lampOiled = true;
    game.mem.clockWound = true;
    game.mem.lensAligned = true;
    game.mem.lampLit = true;
    game.mem.metBram = true;
    game.mem.stormWarned = true;
    game.stepsDone = 4;
    game.actions = 6; // take oil, take key, oil, wind, align, light
    game.hoursLeft = 6; // 12 - 6 actions
    game.won = true;
    game.screen = 'settle';
    refreshJournal(game);
  }
  window.__shotReady = false;
  shotReady = false;
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);

refreshDialogue();
applyShot();
requestAnimationFrame(loop);

// Expose a little state for the playtest driver.
window.__tidelamp = {
  state: () => ({
    screen: game.screen,
    stepsDone: game.stepsDone,
    hoursLeft: game.hoursLeft,
    score: score(game).total,
    dialogue: game.dialogue,
  }),
  clickHotspot: (id) => activateHotspot(id),
  select: (id) => selectItem(game.inv, id),
};
