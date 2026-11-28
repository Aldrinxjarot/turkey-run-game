// Turkey Run: Great Escape — the world: stages, scenery, spawning and hiding rows.
// The run crosses four stages from the farmyard to the Freedom Woods gate.
'use strict';

const WORLD = {
  width: 960,
  height: 540,
  groundY: 452,
  escapeMeters: 1500,
  pixelsPerMeter: 46,
};

const STAGES = [
  { until: 450, name: 'THE FARMYARD', sky: ['#f9d976', '#f7b733'], hill: '#c97e35', field: '#a8662a' },
  { until: 900, name: 'PUMPKIN PATCH', sky: ['#fbc687', '#f49f45'], hill: '#b96f2e', field: '#96601f' },
  { until: 1250, name: 'THE KITCHEN YARD', sky: ['#f2a56b', '#e07b39'], hill: '#9c5a26', field: '#7e4d1a' },
  { until: 1501, name: 'THE HOME STRETCH', sky: ['#e88f5a', '#c65a1e'], hill: '#7c4a1e', field: '#66400f' },
];

function stageAt(meters) {
  for (let i = 0; i < STAGES.length; i++) {
    if (meters < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

function stageName(meters) {
  return STAGES[stageAt(meters)].name;
}

// Decor is placed on a fixed repeating rhythm so the world is stable frame to frame.
function drawBackground(ctx, scroll, meters) {
  const stage = STAGES[stageAt(meters)];
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD.groundY);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD.width, WORLD.groundY);

  // Low autumn sun.
  ctx.fillStyle = 'rgba(255, 236, 170, 0.95)';
  ctx.beginPath();
  ctx.arc(806, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 110, 0.35)';
  ctx.beginPath();
  ctx.arc(806, 84, 52, 0, Math.PI * 2);
  ctx.fill();

  drawCloud(ctx, 150 - (scroll * 0.05) % 1100, 70, 1.1);
  drawCloud(ctx, 620 - (scroll * 0.05) % 1100, 118, 0.8);

  // Far hills.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, WORLD.groundY);
  for (let x = 0; x <= WORLD.width; x += 40) {
    const worldX = x + scroll * 0.18;
    ctx.lineTo(x, WORLD.groundY - 66 - Math.sin(worldX * 0.004) * 22 - Math.sin(worldX * 0.013) * 8);
  }
  ctx.lineTo(WORLD.width, WORLD.groundY);
  ctx.closePath();
  ctx.fill();

  // Mid-ground landmarks, one vocabulary per stage.
  const spacing = 460;
  const offset = -(scroll * 0.45) % spacing;
  for (let x = offset - spacing; x < WORLD.width + spacing; x += spacing) {
    const index = Math.round((x + scroll * 0.45) / spacing);
    const kind = ((index % 4) + 4) % 4;
    if (stageAt(meters) === 0) {
      if (kind === 0) drawBarn(ctx, x + 130, WORLD.groundY - 38, 0.9);
      else if (kind === 1) drawAutumnTree(ctx, x + 120, WORLD.groundY - 36, 1.05, false);
      else if (kind === 2) drawAutumnTree(ctx, x + 90, WORLD.groundY - 36, 0.8, true);
    } else if (stageAt(meters) === 1) {
      if (kind === 0) drawAutumnTree(ctx, x + 110, WORLD.groundY - 36, 1.0, true);
      else if (kind === 1) drawBarn(ctx, x + 150, WORLD.groundY - 38, 0.7);
      else if (kind === 2) drawAutumnTree(ctx, x + 80, WORLD.groundY - 36, 0.85, false);
    } else if (stageAt(meters) === 2) {
      if (kind === 0) drawFarmhouse(ctx, x + 140, WORLD.groundY - 38, 0.95);
      else if (kind === 1) drawAutumnTree(ctx, x + 100, WORLD.groundY - 36, 0.9, false);
      else if (kind === 2) drawFarmhouse(ctx, x + 160, WORLD.groundY - 38, 0.66);
    } else {
      if (kind === 0 || kind === 2) drawAutumnTree(ctx, x + 110, WORLD.groundY - 36, 1.2, true);
      else drawAutumnTree(ctx, x + 90, WORLD.groundY - 36, 0.95, false);
    }
  }

  // The ground itself: ploughed field with furrows rushing past.
  ctx.fillStyle = stage.field;
  ctx.fillRect(0, WORLD.groundY, WORLD.width, WORLD.height - WORLD.groundY);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.25)';
  ctx.fillRect(0, WORLD.groundY, WORLD.width, 5);
  ctx.strokeStyle = 'rgba(60, 32, 8, 0.35)';
  ctx.lineWidth = 3;
  const furrowGap = 74;
  const furrowOffset = -(scroll % furrowGap);
  ctx.beginPath();
  for (let x = furrowOffset; x < WORLD.width + furrowGap; x += furrowGap) {
    ctx.moveTo(x, WORLD.groundY + 26);
    ctx.lineTo(x - 18, WORLD.height);
  }
  ctx.stroke();

  // Near pumpkins scattered by the path.
  const pumpkinGap = 310;
  const pumpkinOffset = -(scroll % pumpkinGap);
  for (let x = pumpkinOffset; x < WORLD.width + pumpkinGap; x += pumpkinGap) {
    const index = Math.round((x + scroll) / pumpkinGap);
    if (((index * 37) % 5) !== 0) drawPumpkin(ctx, x + 40, WORLD.height - 14, 0.8);
  }
}

// A corn row the turkey can vanish into: while inside, the farmer loses the scent.
function drawCornRow(ctx, x) {
  const sway = Math.sin(Date.now() * 0.002 + x * 0.05) * 2;
  for (let stalk = 0; stalk < 7; stalk++) {
    const sx = x + stalk * 17;
    ctx.strokeStyle = '#4a7a26';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(sx, WORLD.groundY + 4);
    ctx.quadraticCurveTo(sx + sway, WORLD.groundY - 60, sx + sway * 1.6, WORLD.groundY - 118);
    ctx.stroke();
    ctx.fillStyle = '#6da544';
    ctx.beginPath();
    ctx.ellipse(sx + 6, WORLD.groundY - 74, 13, 5, 0.6, 0, Math.PI * 2);
    ctx.ellipse(sx - 6, WORLD.groundY - 46, 13, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.ellipse(sx + sway * 1.4, WORLD.groundY - 104, 5, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Deterministic pseudo-random from a spawn index, so runs feel varied but fair.
function spawnRoll(index, salt) {
  let n = (index * 2654435761 + salt * 40503) >>> 0;
  n = (n ^ (n >> 13)) >>> 0;
  return (n % 1000) / 1000;
}

// Decide what waits at the next spawn point, given distance and difficulty.
function nextSpawn(index, meters) {
  const roll = spawnRoll(index, 7);
  const late = meters > 820;
  const mid = meters > 420;
  if (roll < 0.16) return { kind: 'cornrow', width: 120 };
  if (roll < 0.34) return { kind: 'corn', width: 26 };
  if (roll < 0.40) return { kind: 'pie', width: 26 };
  if (roll < 0.56) return { kind: 'fence', width: 56 };
  if (roll < 0.70) return { kind: 'hay', width: 46 };
  if (roll < (late ? 0.94 : mid ? 0.86 : 0.78)) return { kind: 'oven', width: 62 };
  return { kind: 'corn', width: 26 };
}

// Gap to the next spawn point: shrinks as the run heats up, never unfair.
function nextSpawnGap(index, meters, speed) {
  const base = 430 - Math.min(150, meters * 0.09);
  return base + spawnRoll(index, 13) * 210 + speed * 0.18;
}
