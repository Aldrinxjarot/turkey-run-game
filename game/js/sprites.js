// Turkey Run: Great Escape — every character and prop, drawn with canvas paths.
// Original autumn art: no images, no fonts, nothing loaded from anywhere.
'use strict';

function drawTurkey(ctx, x, y, frame, ducking, flapping) {
  const legSwing = Math.sin(frame * 0.55) * 9;
  ctx.save();
  ctx.translate(x, y);
  if (ducking) ctx.translate(0, 10);

  // Legs (animated run cycle).
  ctx.strokeStyle = '#e8a020';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-4 + legSwing, 24);
  ctx.moveTo(10, 6);
  ctx.lineTo(10 - legSwing, 24);
  ctx.stroke();

  // Tail fan: five autumn feathers behind the body.
  const fanColors = ['#a34d1c', '#c96a24', '#8a3b12', '#d98a30', '#7c2f0e'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.5 - i * 0.28;
    ctx.save();
    ctx.translate(-26, -12);
    ctx.rotate(angle);
    ctx.fillStyle = fanColors[i];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(-30, 0, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, -8, 30, 21, ducking ? 0.12 : -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96622c';
  ctx.beginPath();
  ctx.ellipse(4, -13, 22, 14, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Wing (flaps hard on a double jump).
  ctx.save();
  ctx.translate(-2, -10);
  ctx.rotate(flapping ? Math.sin(frame * 2.4) * 0.7 : 0.15);
  ctx.fillStyle = '#5d3717';
  ctx.beginPath();
  ctx.ellipse(-4, 4, 17, 9, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  const headX = ducking ? 30 : 24;
  const headY = ducking ? -12 : -30;
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(18, -16);
  ctx.quadraticCurveTo(26, -22, headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(headX, headY, 11, 0, Math.PI * 2);
  ctx.fill();
  // Snood and wattle.
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 7, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2b234';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 3);
  ctx.lineTo(headX + 22, headY);
  ctx.lineTo(headX + 8, headY + 4);
  ctx.closePath();
  ctx.fill();
  // Eye (wide, determined).
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(headX + 3, headY - 3, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1005';
  ctx.beginPath();
  ctx.arc(headX + 4.4, headY - 3, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, y, frame, windup) {
  const legSwing = Math.sin(frame * 0.62) * 11;
  ctx.save();
  ctx.translate(x, y);

  // Legs in overalls, boots.
  ctx.strokeStyle = '#2e4d8f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -34);
  ctx.lineTo(-5 + legSwing, -2);
  ctx.moveTo(7, -34);
  ctx.lineTo(7 - legSwing, -2);
  ctx.stroke();
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(-14 + legSwing, -6, 15, 6);
  ctx.fillRect(0 - legSwing, -6, 15, 6);

  // Torso: red shirt, denim overalls.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-14, -74, 30, 42);
  ctx.fillStyle = '#2e4d8f';
  ctx.fillRect(-14, -52, 30, 22);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-2, -50, 4, 4);

  // Back arm swinging.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -68);
  ctx.lineTo(-20, -44 + legSwing * 0.5);
  ctx.stroke();

  // Head, beard, straw hat.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(1, -86, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d3c8';
  ctx.beginPath();
  ctx.arc(3, -79, 8, 0.4, Math.PI - 0.4);
  ctx.fill();
  ctx.fillStyle = '#e8c95a';
  ctx.fillRect(-15, -99, 34, 6);
  ctx.fillRect(-8, -110, 20, 12);
  ctx.fillStyle = '#1c1005';
  ctx.beginPath();
  ctx.arc(5, -87, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Front arm: raised in a throw windup, or pumping as he runs.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -68);
  if (windup) {
    ctx.lineTo(30, -88);
  } else {
    ctx.lineTo(22, -46 - legSwing * 0.5);
  }
  ctx.stroke();
  if (windup) drawCarvingKnife(ctx, 34, -92, -0.6);
  ctx.restore();
}

function drawCarvingKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#c9ced6';
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(30, -2);
  ctx.lineTo(34, 2);
  ctx.lineTo(4, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-12, -3, 13, 7);
  ctx.restore();
}

function drawOven(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Body: a squat black range oven on little feet.
  ctx.fillStyle = '#2f2a30';
  ctx.fillRect(-30, -64, 62, 58);
  ctx.fillRect(-34, -70, 70, 9);
  ctx.fillStyle = '#17141a';
  ctx.fillRect(-24, -6, 10, 6);
  ctx.fillRect(16, -6, 10, 6);
  // Chimney pipe.
  ctx.fillStyle = '#454049';
  ctx.fillRect(14, -92, 12, 24);
  ctx.fillRect(10, -96, 20, 6);
  // Door with a fire-lit window.
  ctx.fillStyle = '#454049';
  ctx.fillRect(-22, -54, 46, 40);
  const glow = ctx.createRadialGradient(1, -34, 2, 1, -34, 20);
  glow.addColorStop(0, '#ffd76a');
  glow.addColorStop(0.55, '#f07f1e');
  glow.addColorStop(1, '#8f2d0c');
  ctx.fillStyle = glow;
  ctx.fillRect(-16, -48, 34, 28);
  ctx.strokeStyle = '#17141a';
  ctx.lineWidth = 3;
  ctx.strokeRect(-16, -48, 34, 28);
  ctx.beginPath();
  ctx.moveTo(1, -48);
  ctx.lineTo(1, -20);
  ctx.stroke();
  // Handle and dials.
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(-22, -60, 46, 4);
  ctx.beginPath();
  ctx.arc(-12, -66, 3, 0, Math.PI * 2);
  ctx.arc(2, -66, 3, 0, Math.PI * 2);
  ctx.arc(16, -66, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#9c6b3d';
  ctx.fillRect(-26, -34, 56, 7);
  ctx.fillRect(-26, -16, 56, 7);
  ctx.fillStyle = '#87592f';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 22 - 5, 0);
    ctx.lineTo(i * 22 - 5, -44);
    ctx.lineTo(i * 22, -50);
    ctx.lineTo(i * 22 + 5, -44);
    ctx.lineTo(i * 22 + 5, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHayBale(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#dfa92e';
  ctx.beginPath();
  ctx.arc(0, -22, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b98420';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -22, 15, 0, Math.PI * 2);
  ctx.arc(0, -22, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8f2d0c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-23, -30);
  ctx.lineTo(23, -30);
  ctx.stroke();
  ctx.restore();
}

function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.ellipse(-7, 4, 5, 11, -0.5, 0, Math.PI * 2);
  ctx.ellipse(7, 4, 5, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.ellipse(0, -4, 8, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a41f';
  ctx.lineWidth = 1.4;
  for (let r = -9; r <= 9; r += 6) {
    ctx.beginPath();
    ctx.moveTo(-7, r);
    ctx.lineTo(7, r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPie(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.ellipse(0, 4, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d2691e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a34d1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.lineTo(10, -1);
  ctx.moveTo(0, -5);
  ctx.lineTo(0, 3);
  ctx.stroke();
  ctx.fillStyle = '#fff7ea';
  ctx.beginPath();
  ctx.arc(0, -6, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPumpkin(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = '#e07b24';
  ctx.beginPath();
  ctx.ellipse(0, -10, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b95e14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -10, 9, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#4a6b23';
  ctx.fillRect(-2, -26, 5, 7);
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-52, -84, 104, 84);
  ctx.fillStyle = '#7e271d';
  ctx.beginPath();
  ctx.moveTo(-60, -84);
  ctx.lineTo(0, -122);
  ctx.lineTo(60, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(-18, -52, 36, 52);
  ctx.strokeStyle = '#7e271d';
  ctx.lineWidth = 4;
  ctx.strokeRect(-18, -52, 36, 52);
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.lineTo(18, 0);
  ctx.moveTo(18, -52);
  ctx.lineTo(-18, 0);
  ctx.stroke();
  ctx.fillStyle = '#f3e2c2';
  ctx.fillRect(-11, -106, 22, 18);
  ctx.restore();
}

function drawFarmhouse(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#efe3c8';
  ctx.fillRect(-58, -76, 116, 76);
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.moveTo(-66, -76);
  ctx.lineTo(0, -112);
  ctx.lineTo(66, -76);
  ctx.closePath();
  ctx.fill();
  // Chimney with a curl of smoke-grey brick.
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(34, -106, 14, 26);
  // Lit windows and a door: supper is being planned in there.
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(-44, -58, 18, 20);
  ctx.fillRect(26, -58, 18, 20);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-9, -44, 20, 44);
  ctx.restore();
}

function drawAutumnTree(ctx, x, y, scale, hueShift) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -52);
  ctx.moveTo(0, -38);
  ctx.lineTo(-18, -58);
  ctx.moveTo(0, -44);
  ctx.lineTo(16, -64);
  ctx.stroke();
  const blobs = [
    [0, -78, 30, '#c65a1e'],
    [-24, -62, 21, '#d98a30'],
    [24, -64, 22, hueShift ? '#a34d1c' : '#e07b24'],
    [0, -56, 24, '#b95e14'],
  ];
  for (const [bx, by, r, color] of blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWoodsGate(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Two posts and a hand-painted sign: the way out.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-52, -96, 10, 96);
  ctx.fillRect(44, -96, 10, 96);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-58, -100, 118, 26);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM WOODS', 1, -82);
  ctx.restore();
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 250, 238, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(20, -6, 23, 0, Math.PI * 2);
  ctx.arc(44, 0, 17, 0, Math.PI * 2);
  ctx.arc(22, 7, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
