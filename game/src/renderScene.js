// TIDELAMP — render the lamp room scene on canvas.
// One job: paint the room, the keeper, the lamp and the hotspot markers.

import { HOTSPOTS } from './config.js';
import { scatter } from './random.js';

export const SCENE_TOP = 48;
export const SCENE_BOTTOM = 556;

const STARS = scatter(11, 70, 60, 60, 1160, 240);
const SPARKS = scatter(23, 26, 60, 300, 1160, 200);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStoneWall(ctx, game) {
  ctx.fillStyle = '#1d2733';
  ctx.fillRect(0, SCENE_TOP, 1280, SCENE_BOTTOM - SCENE_TOP);
  // Stone courses.
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let y = SCENE_TOP + 42; y < SCENE_BOTTOM; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let x = 40; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, SCENE_TOP);
    ctx.lineTo(x, SCENE_BOTTOM);
    ctx.stroke();
  }
  // Warm wash from the lamp, stronger once it is lit.
  const lit = game.mem.lampLit ? 0.55 : game.mem.lampOiled ? 0.28 : 0.14;
  const glow = ctx.createRadialGradient(640, 260, 20, 640, 260, 520);
  glow.addColorStop(0, `rgba(255,190,90,${lit})`);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, SCENE_TOP, 1280, SCENE_BOTTOM - SCENE_TOP);
}

function drawSeaWindow(ctx, t) {
  // Big round window on the night sea.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 250, 118, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, 140, 0, 370);
  sea.addColorStop(0, '#0a1626');
  sea.addColorStop(0.55, '#0d2138');
  sea.addColorStop(1, '#081120');
  ctx.fillStyle = sea;
  ctx.fillRect(520, 130, 240, 240);
  // Stars through the glass.
  ctx.fillStyle = '#dfe9ff';
  for (const s of STARS) {
    if (s.x < 520 || s.x > 760 || s.y < 130 || s.y > 370) continue;
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + s.tw));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = '#f2ead2';
  ctx.beginPath();
  ctx.arc(700, 180, 16, 0, Math.PI * 2);
  ctx.fill();
  // Sea lines and the red buoy blinking.
  ctx.strokeStyle = 'rgba(140,190,230,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 290 + i * 18;
    ctx.beginPath();
    ctx.moveTo(540, y);
    ctx.quadraticCurveTo(640, y + 5, 740, y);
    ctx.stroke();
  }
  const blink = 0.5 + 0.5 * Math.sin(t / 500);
  ctx.fillStyle = `rgba(255,70,60,${0.5 + 0.5 * blink})`;
  ctx.beginPath();
  ctx.arc(590, 330, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb0a0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('RED BUOY', 560, 300);
  ctx.restore();
  // Brass window ring and mullions.
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 250, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,47,0.9)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 132);
  ctx.lineTo(640, 368);
  ctx.moveTo(522, 250);
  ctx.lineTo(758, 250);
  ctx.stroke();
}

function drawLamp(ctx, game, t) {
  const lit = game.mem.lampLit;
  const oiled = game.mem.lampOiled;
  // Pedestal.
  ctx.fillStyle = '#3a332a';
  ctx.fillRect(596, 420, 88, 26);
  ctx.fillStyle = '#54432a';
  ctx.fillRect(588, 446, 104, 12);
  // Brass body.
  ctx.fillStyle = '#a87f2e';
  ctx.beginPath();
  ctx.ellipse(640, 400, 46, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.ellipse(640, 396, 34, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lens facets.
  ctx.strokeStyle = '#6e5220';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 14, 350);
    ctx.lineTo(640 + i * 14, 446);
    ctx.stroke();
  }
  // The light itself.
  if (lit) {
    const flick = 0.85 + 0.15 * Math.sin(t / 130);
    const beam = ctx.createRadialGradient(640, 398, 8, 640, 398, 190);
    beam.addColorStop(0, `rgba(255,240,180,${0.95 * flick})`);
    beam.addColorStop(0.4, `rgba(255,200,100,${0.55 * flick})`);
    beam.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(640, 398, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(640, 398, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (oiled) {
    ctx.fillStyle = 'rgba(255,220,140,0.5)';
    ctx.beginPath();
    ctx.arc(640, 398, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c2417';
    ctx.beginPath();
    ctx.arc(640, 398, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wick cap.
  ctx.fillStyle = '#6e5220';
  ctx.fillRect(632, 336, 16, 14);
}

function drawClockwork(ctx, game, t) {
  const wound = game.mem.clockWound;
  const spin = wound ? t / 900 : 0;
  const cx = 835;
  const cy = 400;
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(cx - 65, cy - 70, 130, 140);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 65, cy - 70, 130, 140);
  for (const [gx, gy, r, phase] of [[-28, -28, 26, 0], [30, -24, 20, 0.5], [-24, 30, 18, 0.3], [28, 32, 24, 0.8]]) {
    ctx.save();
    ctx.translate(cx + gx, cy + gy);
    ctx.rotate(spin + phase);
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
      ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e5220';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Winding socket.
  ctx.fillStyle = wound ? '#7fb069' : '#d9c27a';
  ctx.fillRect(cx - 6, cy + 56, 12, 12);
}

function drawCabinet(ctx) {
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(150, 330, 120, 170);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 330, 120, 170);
  ctx.strokeStyle = 'rgba(138,106,47,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(210, 330);
  ctx.lineTo(210, 500);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(204, 420, 5, 0, Math.PI * 2);
  ctx.arc(216, 420, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SPARE LENSES', 158, 352);
}

function drawKeeper(ctx, game, t) {
  const bob = Math.sin(t / 700) * 2;
  const x = 965;
  const y = 300 + bob;
  // Coat.
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 210);
  ctx.quadraticCurveTo(x - 52, y + 60, x - 18, y + 30);
  ctx.lineTo(x + 18, y + 30);
  ctx.quadraticCurveTo(x + 52, y + 60, x + 42, y + 210);
  ctx.closePath();
  ctx.fill();
  // Brass buttons.
  ctx.fillStyle = '#c9a24a';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x, y + 80 + i * 28, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head and beard.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y + 8, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 14);
  ctx.quadraticCurveTo(x - 24, y + 62, x, y + 66);
  ctx.quadraticCurveTo(x + 24, y + 62, x + 20, y + 14);
  ctx.quadraticCurveTo(x, y + 26, x - 20, y + 14);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.arc(x, y - 6, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 26, y - 8, 52, 6);
  // Eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x - 8, y + 6, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 6, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Lantern in hand.
  const lx = x - 62;
  const ly = y + 120;
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 10, ly - 14, 20, 30);
  const lampGlow = game.mem.lampLit ? 0.95 : 0.55;
  ctx.fillStyle = `rgba(255,200,100,${lampGlow})`;
  ctx.fillRect(lx - 7, ly - 10, 14, 22);
  ctx.beginPath();
  ctx.arc(lx, ly + 20, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a2f';
  ctx.fill();
  // Name tag.
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('OLD KEEPER BRAM', x - 62, y + 226);
}

function drawWorkbench(ctx, game) {
  ctx.fillStyle = '#3d2c1c';
  ctx.fillRect(300, 480, 380, 22);
  ctx.fillStyle = '#54432a';
  ctx.fillRect(300, 502, 380, 8);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(312, 510, 14, 46);
  ctx.fillRect(654, 510, 14, 46);
  // Oil can, if not yet taken.
  if (!game.mem.oilTaken) {
    ctx.fillStyle = '#7a6a4a';
    ctx.fillRect(330, 438, 62, 42);
    ctx.fillStyle = '#9a8a5a';
    ctx.beginPath();
    ctx.moveTo(392, 446);
    ctx.lineTo(418, 432);
    ctx.lineTo(418, 446);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(352, 428, 18, 12);
  }
  // Journal on the bench.
  ctx.fillStyle = '#d9c9a0';
  ctx.save();
  ctx.translate(475, 470);
  ctx.rotate(-0.06);
  ctx.fillRect(-40, -16, 80, 32);
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 2;
  ctx.strokeRect(-40, -16, 80, 32);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();
  // Brass key on its hook, if not yet taken.
  if (!game.mem.keyTaken) {
    const kx = 1085;
    const ky = 452;
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(kx, ky, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx, ky + 12);
    ctx.lineTo(kx, ky + 30);
    ctx.moveTo(kx, ky + 22);
    ctx.lineTo(kx + 10, ky + 22);
    ctx.moveTo(kx, ky + 30);
    ctx.lineTo(kx + 10, ky + 30);
    ctx.stroke();
  }
  // Storm glass on the left wall shelf.
  ctx.fillStyle = '#9ab8c9';
  ctx.beginPath();
  ctx.moveTo(105, 150);
  ctx.lineTo(125, 150);
  ctx.lineTo(118, 260);
  ctx.lineTo(112, 260);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,140,160,0.7)';
  ctx.fillRect(105, 220, 20, 40);
}

function drawHotspotMarkers(ctx, game, hoverId, focusId) {
  const always = new Set(['lamp', 'clockwork', 'cabinet']);
  for (const hs of HOTSPOTS) {
    const takenGone =
      (hs.id === 'oilcan' && game.mem.oilTaken) ||
      (hs.id === 'brasskey' && game.mem.keyTaken);
    if (takenGone) continue;
    const active = hs.id === hoverId || hs.id === focusId;
    const labelled = always.has(hs.id) || active;
    ctx.save();
    // Only the hovered / focused hotspot gets a dashed outline. The rest
    // show just a pulsing dot, so the painting stays a painting.
    if (active) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Pulsing dot at the hotspot centre.
    const pulse = 0.55 + 0.45 * Math.sin(Date.now() / 400);
    ctx.fillStyle = active ? '#ffd76a' : `rgba(255,215,106,${0.4 + 0.3 * pulse})`;
    ctx.beginPath();
    ctx.arc(hs.x + hs.w / 2, hs.y + hs.h / 2, active ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    if (labelled) {
      ctx.font = 'bold 13px Georgia, serif';
      const text = hs.label + '  ·  ' + hs.hint;
      const tw = ctx.measureText(text).width;
      const lx = Math.max(8, Math.min(1280 - tw - 24, hs.x + hs.w / 2 - tw / 2 - 6));
      const ly = hs.y + hs.h + 4;
      ctx.fillStyle = 'rgba(10,14,22,0.85)';
      roundRect(ctx, lx, ly, tw + 12, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(text, lx + 6, ly + 16);
    }
    ctx.restore();
  }
}

export function renderScene(ctx, game, hoverId, focusId, t) {
  drawStoneWall(ctx, game);
  drawSeaWindow(ctx, t);
  drawCabinet(ctx);
  drawLamp(ctx, game, t);
  drawClockwork(ctx, game, t);
  drawKeeper(ctx, game, t);
  drawWorkbench(ctx, game);
  // Sea sparkle.
  ctx.fillStyle = 'rgba(180,220,255,0.5)';
  for (const s of SPARKS) {
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 800 + s.tw));
    ctx.fillRect(s.x, s.y, 2, 2);
  }
  ctx.globalAlpha = 1;
  drawHotspotMarkers(ctx, game, hoverId, focusId);
}
