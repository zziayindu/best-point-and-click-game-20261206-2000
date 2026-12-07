// TIDELAMP — render the keeper's journal / codex page.
// One job: show the clues the player has found, and which are still hidden.

import { JOURNAL_ENTRIES } from './config.js';
import { wrapText } from './renderHud.js';

export function renderJournal(ctx, game) {
  ctx.fillStyle = 'rgba(6,10,18,0.88)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(240, 70, 800, 580);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  ctx.strokeRect(240, 70, 800, 580);
  ctx.fillStyle = '#2a2118';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText("KEEPER'S JOURNAL", 290, 120);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#6a5a3a';
  const allFound = game.cluesFound >= JOURNAL_ENTRIES.length;
  ctx.fillText(allFound ? 'Bram wrote it all down. All four entries inked — the order is clear.' : 'Bram wrote it all down. The clues you have found are inked in — the rest are still blank.', 290, 148);
  let y = 190;
  for (const entry of JOURNAL_ENTRIES) {
    const found = entry.found || game.journalFound.has(entry.id);
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText((found ? '◆ ' : '◇ ') + entry.title, 290, y);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = found ? '#3a3226' : '#a89878';
    const body = found ? entry.body : '— not yet found. Ask Bram, or look closer at the room. —';
    y = wrapText(ctx, body, 290, y + 28, 700, 24) + 22;
    ctx.strokeStyle = 'rgba(138,106,47,0.4)';
    ctx.beginPath();
    ctx.moveTo(290, y);
    ctx.lineTo(990, y);
    ctx.stroke();
    y += 18;
  }
  ctx.fillStyle = '#6a5a3a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`CLUES FOUND: ${game.cluesFound} of ${JOURNAL_ENTRIES.length}   ·   Esc or click to close`, 290, 610);
}
