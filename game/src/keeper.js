// keeper.js — draws the two people: old keeper Elias with his white beard and
// oilskin coat, and the young apprentice (the player) who walks to hotspots.
export function drawKeeper(ctx, x, y, scale, t, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(t / 1400) * 1.6;
  ctx.translate(0, bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // legs and boots
  ctx.fillStyle = '#2c2f38';
  ctx.fillRect(-13, -52, 10, 48);
  ctx.fillRect(4, -52, 10, 48);
  ctx.fillStyle = '#191411';
  ctx.fillRect(-16, -8, 15, 7);
  ctx.fillRect(3, -8, 15, 7);
  // oilskin coat, a clear tall silhouette
  const coat = ctx.createLinearGradient(0, -150, 0, -40);
  coat.addColorStop(0, lit ? '#8a6f3c' : '#6d5730');
  coat.addColorStop(1, '#4a3a1e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -46);
  ctx.quadraticCurveTo(-28, -120, -16, -148);
  ctx.lineTo(16, -148);
  ctx.quadraticCurveTo(28, -120, 24, -46);
  ctx.quadraticCurveTo(0, -38, -24, -46);
  ctx.fill();
  // belt and buttons
  ctx.fillStyle = '#2e2113';
  ctx.fillRect(-25, -86, 50, 8);
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath(); ctx.arc(0, -120, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -104, 2.6, 0, Math.PI * 2); ctx.fill();
  // arms: one rests on a cane, the other hangs loose
  ctx.strokeStyle = '#5d4826';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -140); ctx.quadraticCurveTo(-30, -105, -24, -74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -140); ctx.quadraticCurveTo(30, -108, 26, -80); ctx.stroke();
  ctx.strokeStyle = '#7a5c33';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(26, -80); ctx.lineTo(30, -6); ctx.stroke();
  // head, white beard, sou'wester hat
  ctx.fillStyle = '#d9a37e';
  ctx.beginPath(); ctx.arc(0, -168, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9e6df';
  ctx.beginPath();
  ctx.moveTo(-13, -160);
  ctx.quadraticCurveTo(-15, -128, -6, -118);
  ctx.quadraticCurveTo(0, -112, 6, -118);
  ctx.quadraticCurveTo(15, -128, 13, -160);
  ctx.quadraticCurveTo(0, -150, -13, -160);
  ctx.fill();
  ctx.fillStyle = '#3d3a35';
  ctx.beginPath();
  ctx.moveTo(-22, -176);
  ctx.quadraticCurveTo(0, -192, 22, -176);
  ctx.quadraticCurveTo(26, -168, 18, -168);
  ctx.lineTo(-18, -168);
  ctx.quadraticCurveTo(-26, -168, -22, -176);
  ctx.fill();
  // eyes under the brim
  ctx.fillStyle = '#241d16';
  ctx.beginPath(); ctx.arc(-6, -170, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -170, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawApprentice(ctx, x, y, scale, walking, t, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const step = walking ? Math.sin(t / 90) * 5 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  // legs alternate while walking
  ctx.fillStyle = '#33404f';
  ctx.save(); ctx.translate(-7, -40); ctx.rotate(step * 0.02); ctx.fillRect(-4, 0, 9, 38); ctx.restore();
  ctx.save(); ctx.translate(7, -40); ctx.rotate(-step * 0.02); ctx.fillRect(-4, 0, 9, 38); ctx.restore();
  ctx.fillStyle = '#191411';
  ctx.fillRect(-13, -4, 12, 6);
  ctx.fillRect(2, -4, 12, 6);
  // teal sweater — the apprentice reads as a small bright figure against the wood
  const body = ctx.createLinearGradient(0, -118, 0, -38);
  body.addColorStop(0, '#3f7d8c');
  body.addColorStop(1, '#2a5563');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-17, -38);
  ctx.quadraticCurveTo(-19, -92, -12, -116);
  ctx.lineTo(12, -116);
  ctx.quadraticCurveTo(19, -92, 17, -38);
  ctx.quadraticCurveTo(0, -32, -17, -38);
  ctx.fill();
  ctx.strokeStyle = '#2a5563';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(t / 90) * 6 : 2;
  ctx.beginPath(); ctx.moveTo(-13, -108); ctx.quadraticCurveTo(-20, -80, -16 + swing * 0.4, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, -108); ctx.quadraticCurveTo(20, -80, 16 - swing * 0.4, -58); ctx.stroke();
  // head with a mop of dark hair and a hopeful face
  ctx.fillStyle = '#e0aa84';
  ctx.beginPath(); ctx.arc(0, -132, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e2019';
  ctx.beginPath(); ctx.arc(0, -138, 13.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13.5, -140, 27, 5);
  ctx.fillStyle = '#241d16';
  ctx.beginPath(); ctx.arc(4, -131, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
