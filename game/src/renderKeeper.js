// TIDELAMP — render Old Keeper Bram, the NPC who remembers.
// One job: paint Bram — coat, beard, cap, lantern — and his name tag.

export function drawKeeper(ctx, game, t) {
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
