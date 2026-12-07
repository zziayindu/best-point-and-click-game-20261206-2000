// TIDELAMP — render the settlement screen (win or fail).
// One job: show the final score, the cause, the breakdown and restart.

import { score } from './puzzles.js';
import { wrapText } from './renderHud.js';

export function renderSettle(ctx, game) {
  ctx.fillStyle = game.won ? '#0a1a12' : '#1a0e0a';
  ctx.fillRect(0, 0, 1280, 720);
  const sc = score(game);
  if (game.won) {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(640, 130, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,200,100,0.25)';
    ctx.beginPath();
    ctx.moveTo(640, 130);
    ctx.lineTo(240, 60);
    ctx.lineTo(240, 200);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 130);
    ctx.lineTo(1040, 60);
    ctx.lineTo(1040, 200);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('THE LAMP IS LIT', 640 - ctx.measureText('THE LAMP IS LIT').width / 2, 260);
    ctx.fillStyle = '#f2ead2';
    ctx.font = '22px Georgia, serif';
    const line = 'The Marrow rounds the rocks by the beam, forty souls and a hold of winter grain safe. Bram claps your shoulder: "Well kept, apprentice."';
    wrapText(ctx, line, 340, 310, 600, 30);
  } else {
    ctx.fillStyle = '#ff8a70';
    ctx.font = 'bold 56px Georgia, serif';
    const title = 'DAWN CAME TOO SOON';
    ctx.fillText(title, 640 - ctx.measureText(title).width / 2, 200);
    ctx.fillStyle = '#f2ead2';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(game.failCause, 640 - ctx.measureText(game.failCause).width / 2, 260);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 20px Georgia, serif';
    const tip = game.failTip || 'Follow the order in the journal — oil, wind, align, light.';
    wrapText(ctx, tip, 340, 310, 600, 28);
  }
  // Score breakdown.
  const rows = [
    ['Lamp jobs done', `${game.stepsDone} / 4`, `${sc.steps} pts`],
    ['Clues found', `${game.cluesFound}`, `${sc.clues} pts`],
    ['Night left at the lamp', game.won ? `${game.hoursLeft} hours` : '0 hours', `${sc.night} pts`],
    ['Actions taken', `${game.actions}`, '—'],
  ];
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('SCORE BREAKDOWN', 340, 420);
  let y = 458;
  ctx.font = '19px Georgia, serif';
  for (const [label, value, pts] of rows) {
    ctx.fillStyle = '#f2ead2';
    ctx.fillText(label, 340, y);
    ctx.fillText(value, 700, y);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(pts, 880, y);
    y += 32;
  }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`FINAL SCORE: ${sc.total}`, 340, y + 16);
  ctx.fillStyle = '#8fe388';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('▶  CLICK OR PRESS ENTER TO KEEP THE LIGHT AGAIN', 340, y + 64);
  ctx.fillStyle = '#5a6a80';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('TIDELAMP — Keeper of the Last Light · an original point-and-click tale', 340, y + 96);
}
