// TIDELAMP — render the HUD: night meter, objective, dialogue, inventory.
// One job: draw everything outside the scene painting.

import { NIGHT_HOURS, ONE_RULE } from './config.js';
import { bannerActive, score } from './puzzles.js';

export const DIALOG_TOP = 556;
export const DIALOG_BOTTOM = 644;
export const INV_TOP = 644;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function objectiveLine(game) {
  const mem = game.mem;
  if (mem.lampLit) return 'THE LAMP BURNS — the Marrow is safe';
  if (mem.lensAligned) return 'LIGHT THE LAMP — the beam sits on the red buoy';
  if (mem.clockWound) return 'ALIGN THE LENS to the red buoy (click the lamp)';
  if (mem.lampOiled) return 'WIND THE CLOCKWORK with the brass key';
  if (mem.oilTaken) return 'OIL THE LAMP with the oil can';
  return 'TAKE THE OIL CAN — and ask Bram what to do';
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#101826';
  ctx.fillRect(0, 0, 1280, 48);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('TIDELAMP', 16, 31);
  ctx.fillStyle = '#9fb4d0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Keeper of the Last Light', 140, 30);
  // Objective.
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 15px Georgia, serif';
  const obj = objectiveLine(game);
  const ow = ctx.measureText(obj).width;
  ctx.fillText(obj, 640 - ow / 2, 30);
  // Night meter: hours left until dawn.
  const label = `NIGHT  ${game.hoursLeft} / ${NIGHT_HOURS} HOURS TO DAWN`;
  ctx.font = 'bold 14px Georgia, serif';
  const lw = ctx.measureText(label).width;
  ctx.fillStyle = game.hoursLeft <= 3 ? '#ff8a70' : '#ffd76a';
  ctx.fillText(label, 1264 - lw, 22);
  const barW = 180;
  const bx = 1264 - barW;
  ctx.fillStyle = '#2a3648';
  ctx.fillRect(bx, 28, barW, 8);
  ctx.fillStyle = game.hoursLeft <= 3 ? '#ff8a70' : '#ffd76a';
  ctx.fillRect(bx, 28, barW * (game.hoursLeft / NIGHT_HOURS), 8);
}

// The result banner is drawn AFTER the scene, so the wall never paints over it.
export function drawBanner(ctx, game) {
  if (!bannerActive(game)) return;
  ctx.font = 'bold 16px Georgia, serif';
  const bw = ctx.measureText(game.banner).width;
  ctx.fillStyle = 'rgba(10,14,22,0.9)';
  roundRect(ctx, 640 - bw / 2 - 14, 56, bw + 28, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#8fe388';
  ctx.fillText(game.banner, 640 - bw / 2, 76);
}

export function drawDialogueBar(ctx, game, hoverId) {
  ctx.fillStyle = '#141c28';
  ctx.fillRect(0, DIALOG_TOP, 1280, DIALOG_BOTTOM - DIALOG_TOP);
  ctx.strokeStyle = '#3a4a60';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, DIALOG_TOP);
  ctx.lineTo(1280, DIALOG_TOP);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('BRAM SAYS', 16, DIALOG_TOP + 20);
  ctx.fillStyle = '#f2ead2';
  ctx.font = '17px Georgia, serif';
  const line = game.dialogue || 'Click a hotspot — or talk to Bram.';
  wrapText(ctx, line, 16, DIALOG_TOP + 44, 1248, 22);
  if (hoverId) {
    ctx.fillStyle = '#9fb4d0';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Hover: ' + hoverId, 16, DIALOG_BOTTOM - 8);
  }
}

export function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line === '' ? w : line + ' ' + w;
    if (ctx.measureText(test).width > maxW && line !== '') {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lh;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
  return cy;
}

function drawItemIcon(ctx, kind, x, y, s) {
  if (kind === 'can') {
    ctx.fillStyle = '#7a6a4a';
    ctx.fillRect(x, y, s, s * 0.7);
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(x + s * 0.35, y - s * 0.2, s * 0.3, s * 0.2);
    ctx.beginPath();
    ctx.moveTo(x + s, y + s * 0.15);
    ctx.lineTo(x + s * 1.3, y);
    ctx.lineTo(x + s * 1.3, y + s * 0.25);
    ctx.closePath();
    ctx.fillStyle = '#9a8a5a';
    ctx.fill();
  } else {
    // Brass key.
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + s * 0.3, y + s * 0.35, s * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.55, y + s * 0.35);
    ctx.lineTo(x + s * 1.25, y + s * 0.35);
    ctx.moveTo(x + s * 1.0, y + s * 0.35);
    ctx.lineTo(x + s * 1.0, y + s * 0.6);
    ctx.moveTo(x + s * 1.25, y + s * 0.35);
    ctx.lineTo(x + s * 1.25, y + s * 0.6);
    ctx.stroke();
  }
}

export function drawInventory(ctx, game) {
  ctx.fillStyle = '#0d1420';
  ctx.fillRect(0, INV_TOP, 1280, 720 - INV_TOP);
  ctx.strokeStyle = '#3a4a60';
  ctx.beginPath();
  ctx.moveTo(0, INV_TOP);
  ctx.lineTo(1280, INV_TOP);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY  —  click an object to select it, then click a hotspot to use it  ·  1/2 select  ·  Tab cycles  ·  Esc closes', 16, INV_TOP + 20);
  let sx = 16;
  for (const item of game.inv.items) {
    const taken = item.taken;
    const selected = game.inv.selected === item.id;
    ctx.fillStyle = selected ? '#3a2f10' : '#1a2434';
    roundRect(ctx, sx, INV_TOP + 30, 150, 34, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : '#3a4a60';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, sx, INV_TOP + 30, 150, 34, 6);
    ctx.stroke();
    if (taken) {
      drawItemIcon(ctx, item.icon, sx + 8, INV_TOP + 40, 20);
      ctx.fillStyle = '#f2ead2';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(item.name + (selected ? '  ✓' : ''), sx + 48, INV_TOP + 52);
    } else {
      ctx.fillStyle = '#5a6a80';
      ctx.font = '14px Georgia, serif';
      ctx.fillText('— ' + item.name + ' (not yet found)', sx + 10, INV_TOP + 52);
    }
    sx += 166;
  }
  // Score so far, right side.
  const sc = score(game);
  ctx.fillStyle = '#9fb4d0';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`STEPS ${game.stepsDone}/4   CLUES ${game.cluesFound}   SCORE ${sc.total}`, 900, INV_TOP + 52);
}

export function drawTitleScreen(ctx, game) {
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(0, 0, 1280, 720);
  // Big moon and sea.
  ctx.fillStyle = '#f2ead2';
  ctx.beginPath();
  ctx.arc(1020, 150, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d2138';
  ctx.fillRect(0, 470, 1280, 250);
  ctx.strokeStyle = 'rgba(140,190,230,0.3)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 500 + i * 40);
    ctx.quadraticCurveTo(640, 505 + i * 40, 1280, 500 + i * 40);
    ctx.stroke();
  }
  // Lighthouse silhouette.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.moveTo(180, 470);
  ctx.lineTo(210, 180);
  ctx.lineTo(270, 180);
  ctx.lineTo(300, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(240, 160, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,200,100,0.25)';
  ctx.beginPath();
  ctx.moveTo(240, 160);
  ctx.lineTo(620, 90);
  ctx.lineTo(620, 230);
  ctx.closePath();
  ctx.fill();
  // Title.
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('TIDELAMP', 480, 220);
  ctx.fillStyle = '#f2ead2';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('Keeper of the Last Light', 480, 268);
  ctx.fillStyle = '#9fb4d0';
  ctx.font = '19px Georgia, serif';
  wrapText(
    ctx,
    'You are Wren, the new keeper’s apprentice. The lamp is cold, the tide-ship Marrow is due at dawn, and Old Keeper Bram remembers everything you do.',
    480, 320, 720, 28,
  );
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(ONE_RULE, 480, 440);
  ctx.fillStyle = '#f2ead2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Click a hotspot to explore. Talk to Bram. Read the journal.', 480, 480);
  ctx.fillText('Click INVENTORY objects to select them, then click a hotspot to use them.', 480, 512);
  ctx.fillStyle = '#8fe388';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('▶  CLICK TO BEGIN THE NIGHT  (or press Enter)', 480, 580);
  ctx.fillStyle = '#5a6a80';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse + keyboard · Tab cycles hotspots · 1/2 select objects · Esc closes panels · M mutes', 480, 620);
}
