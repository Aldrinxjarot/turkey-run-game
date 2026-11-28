// Turkey Run: Great Escape — the game itself: states, physics, the farmer's
// chase, carving knives, collisions, the HUD and the title and end screens.
// You are the turkey. Dinner is at the farmhouse. The Freedom Woods are
// 1,500 m away. Run.
'use strict';

const TURKEY_X = 230;
const GRAVITY = 2500;
const JUMP_VELOCITY = -950;
const FLAP_VELOCITY = -790;
const START_SPEED = 320;
const MAX_SPEED = 660;
const SPEED_GAIN = 5.5;
const MAX_GAP = 30;
const START_GAP = 24;
const ESCAPE_PX = WORLD.escapeMeters * WORLD.pixelsPerMeter;

const game = {
  state: 'title',
  time: 0,
  frame: 0,
  distancePx: 0,
  speed: START_SPEED,
  score: 0,
  cornEaten: 0,
  pieBonus: 0,
  nearMisses: 0,
  feathers: 3,
  gap: START_GAP,
  hidden: false,
  invulnerableUntil: 0,
  slowUntil: 0,
  shakeUntil: 0,
  stageSeen: 0,
  stageBannerUntil: 0,
  best: 0,
  entities: [],
  knives: [],
  particles: [],
  nextSpawnAt: 900,
  spawnIndex: 0,
  knifeCooldownUntil: 6,
  windupUntil: 0,
  windupKnifeLow: false,
  endAt: 0,
};

const turkey = {
  y: WORLD.groundY,
  vy: 0,
  grounded: true,
  flapped: false,
  ducking: false,
  groundLevel: WORLD.groundY,
};

let keysDown = {};
let paused = false;

function meters() {
  return game.distancePx / WORLD.pixelsPerMeter;
}

function resetRun() {
  game.state = 'playing';
  game.time = 0;
  game.distancePx = 0;
  game.speed = START_SPEED;
  game.score = 0;
  game.cornEaten = 0;
  game.pieBonus = 0;
  game.nearMisses = 0;
  game.feathers = 3;
  game.gap = START_GAP;
  game.hidden = false;
  game.invulnerableUntil = 0;
  game.slowUntil = 0;
  game.shakeUntil = 0;
  game.stageSeen = 0;
  game.stageBannerUntil = 2.2;
  game.entities = [];
  game.knives = [];
  game.particles = [];
  game.nextSpawnAt = 900;
  game.spawnIndex = 0;
  game.knifeCooldownUntil = 7;
  game.windupUntil = 0;
  turkey.y = WORLD.groundY;
  turkey.vy = 0;
  turkey.grounded = true;
  turkey.flapped = false;
  turkey.ducking = false;
  turkey.groundLevel = WORLD.groundY;
  paused = false;
  SoundBox.startMusic();
}

function turkeyHitbox() {
  const height = turkey.ducking && turkey.grounded ? 34 : 58;
  return {
    left: TURKEY_X - 24,
    right: TURKEY_X + 26,
    top: turkey.y - height,
    bottom: turkey.y,
  };
}

function farmerScreenX() {
  return TURKEY_X - 46 - game.gap * 9;
}

function spawnEntities() {
  while (game.nextSpawnAt < game.distancePx + 1250) {
    const spec = nextSpawn(game.spawnIndex, meters());
    game.entities.push({ kind: spec.kind, worldX: game.nextSpawnAt, width: spec.width, taken: false });
    game.nextSpawnAt += nextSpawnGap(game.spawnIndex, meters(), game.speed);
    game.spawnIndex++;
  }
  game.entities = game.entities.filter((e) => e.worldX + e.width > game.distancePx - 200);
}

function throwKnife(low) {
  const farmerX = Math.max(30, farmerScreenX());
  game.knives.push({
    x: farmerX + 36,
    y: low ? WORLD.groundY - 26 : WORLD.groundY - 86,
    vx: game.speed + 430,
    spin: 0,
    scored: false,
  });
  SoundBox.knifeWhistle();
}

function burstFeathers(x, y, count) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      kind: 'feather',
      x, y,
      vx: (Math.random() - 0.5) * 260,
      vy: -Math.random() * 260 - 60,
      life: 0.9 + Math.random() * 0.5,
      age: 0,
      rot: Math.random() * Math.PI,
    });
  }
}

function dustPuff(x, y) {
  game.particles.push({
    kind: 'dust', x, y,
    vx: -60 - Math.random() * 60,
    vy: -20 - Math.random() * 30,
    life: 0.5, age: 0, rot: 0,
  });
}

function stumble(source) {
  if (game.time < game.invulnerableUntil) return;
  game.feathers -= 1;
  game.gap = Math.max(0, game.gap - 6.5);
  game.invulnerableUntil = game.time + 1.3;
  game.slowUntil = game.time + 0.7;
  game.shakeUntil = game.time + 0.35;
  burstFeathers(TURKEY_X, turkey.y - 30, 7);
  SoundBox.squawk();
  SoundBox.thud();
  if (game.feathers <= 0) endRun(false);
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  game.endAt = game.time;
  game.best = Math.max(game.best, Math.floor(game.score));
  SoundBox.stopMusic();
  if (escaped) SoundBox.escapeFanfare();
  else SoundBox.caughtSting();
}

function updatePlaying(dt) {
  game.time += dt;
  game.frame += dt * (game.speed / 30);

  // Speed and distance.
  game.speed = Math.min(MAX_SPEED, game.speed + SPEED_GAIN * dt);
  const speedMul = game.time < game.slowUntil ? 0.55 : 1;
  game.distancePx += game.speed * speedMul * dt;
  game.score = meters() + game.cornEaten * 25 + game.nearMisses * 15 + game.pieBonus;

  // Stage banner.
  const stage = stageAt(meters());
  if (stage !== game.stageSeen) {
    game.stageSeen = stage;
    game.stageBannerUntil = game.time + 2.2;
  }

  spawnEntities();

  // Turkey vertical physics.
  turkey.ducking = !!keysDown.duck && game.state === 'playing';
  const floorY = currentFloorY();
  if (!turkey.grounded) {
    turkey.vy += GRAVITY * dt * (turkey.ducking ? 2.1 : 1);
    turkey.y += turkey.vy * dt;
    if (turkey.y >= floorY) {
      turkey.y = floorY;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.flapped = false;
      dustPuff(TURKEY_X - 10, turkey.y);
    }
  } else if (floorY > turkey.y) {
    turkey.grounded = false; // walked off a platform edge
  } else {
    turkey.y = floorY;
  }
  if (turkey.grounded && game.frame % 6 < 1) dustPuff(TURKEY_X - 22, turkey.y - 2);

  updateEntities(dt);
  updateFarmer(dt);
  updateKnives(dt);
  updateParticles(dt);

  if (game.distancePx >= ESCAPE_PX) endRun(true);
}

// The floor under the turkey: the ground, or the top of a solid obstacle.
function currentFloorY() {
  const box = turkeyHitbox();
  let floor = WORLD.groundY;
  for (const e of game.entities) {
    if (e.kind !== 'fence' && e.kind !== 'hay' && e.kind !== 'oven') continue;
    const screenX = e.worldX - game.distancePx + TURKEY_X;
    const top = WORLD.groundY - (e.kind === 'oven' ? 70 : e.kind === 'hay' ? 45 : 46);
    if (box.right > screenX + 4 && box.left < screenX + e.width - 4) {
      if (top < floor && turkey.y <= top + 26) floor = top;
    }
  }
  return floor;
}

function updateEntities(dt) {
  const box = turkeyHitbox();
  game.hidden = false;
  for (const e of game.entities) {
    const screenX = e.worldX - game.distancePx + TURKEY_X;
    if (screenX < -160 || screenX > WORLD.width + 60) continue;
    if (e.kind === 'cornrow') {
      if (TURKEY_X > screenX && TURKEY_X < screenX + e.width) game.hidden = true;
      continue;
    }
    if (e.taken) continue;
    if (e.kind === 'corn' || e.kind === 'pie') {
      const cy = WORLD.groundY - 58;
      if (Math.abs(TURKEY_X - screenX) < 40 && Math.abs(turkey.y - 26 - cy) < 52) {
        e.taken = true;
        if (e.kind === 'corn') {
          game.cornEaten += 1;
          game.gap = Math.min(MAX_GAP, game.gap + 1.1);
        } else {
          game.pieBonus += 100;
        }
        SoundBox.munch();
      }
      continue;
    }
    // Solid obstacles: side contact stumbles; standing on top is safe.
    const top = WORLD.groundY - (e.kind === 'oven' ? 70 : e.kind === 'hay' ? 45 : 46);
    const standingOn = turkey.grounded && Math.abs(turkey.y - top) < 3;
    if (!standingOn && box.right > screenX + 5 && box.left < screenX + e.width - 5 && box.bottom > top + 8) {
      stumble(e.kind);
    }
  }
}

function updateFarmer(dt) {
  const pressure = 0.34 + meters() * 0.00035;
  if (game.hidden) {
    game.gap = Math.min(MAX_GAP, game.gap + 2.3 * dt);
  } else if (game.time < game.slowUntil) {
    game.gap -= 3.4 * dt; // he smells blood while you stagger
  } else {
    game.gap += (0.95 - pressure) * dt;
    game.gap = Math.min(MAX_GAP, game.gap);
  }
  if (game.gap <= 0.4) {
    game.gap = 0;
    endRun(false);
    return;
  }

  // Knife throws: he needs to be close enough to matter and done winding up.
  if (game.windupUntil > 0 && game.time >= game.windupUntil) {
    game.windupUntil = 0;
    throwKnife(game.windupKnifeLow);
    game.knifeCooldownUntil = game.time + Math.max(1.5, 3.4 - meters() * 0.0011);
  } else if (game.windupUntil === 0 && game.time >= game.knifeCooldownUntil && game.gap < 21 && !game.hidden) {
    game.windupUntil = game.time + 0.55;
    game.windupKnifeLow = Math.random() < (meters() > 700 ? 0.45 : 0.25);
    SoundBox.spotted();
  }
}

function updateKnives(dt) {
  const box = turkeyHitbox();
  for (const k of game.knives) {
    k.x += (k.vx - game.speed) * dt;
    k.spin += dt * 9;
    if (!k.scored && k.x > TURKEY_X + 30) {
      k.scored = true;
      const missedVertically = k.y < box.top - 6 || k.y > box.bottom;
      if (missedVertically && Math.abs(k.y - (box.top + box.bottom) / 2) < 90) {
        game.nearMisses += 1;
      }
    }
    if (k.x > box.left + 4 && k.x < box.right - 2 && k.y > box.top + 4 && k.y < box.bottom - 2) {
      k.x = WORLD.width + 500; // spent
      stumble('knife');
    }
  }
  game.knives = game.knives.filter((k) => k.x < WORLD.width + 120);
}

function updateParticles(dt) {
  for (const p of game.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'feather') {
      p.vy += 300 * dt;
      p.rot += dt * 5;
    }
  }
  game.particles = game.particles.filter((p) => p.age < p.life);
  // Ambient falling leaves.
  if (Math.random() < dt * 2.2) {
    game.particles.push({
      kind: 'leaf', x: Math.random() * WORLD.width, y: -10,
      vx: -30 - Math.random() * 40, vy: 34 + Math.random() * 30,
      life: 6, age: 0, rot: Math.random() * Math.PI,
    });
  }
}

function doJump() {
  SoundBox.unlock();
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
    resetRun();
    return;
  }
  if (game.state !== 'playing' || paused) return;
  if (turkey.grounded) {
    turkey.vy = JUMP_VELOCITY;
    turkey.grounded = false;
    SoundBox.gobble();
  } else if (!turkey.flapped) {
    turkey.vy = FLAP_VELOCITY;
    turkey.flapped = true;
    SoundBox.flap();
    burstFeathers(TURKEY_X - 16, turkey.y - 16, 2);
  }
}

// ---------------------------------------------------------------- drawing --

function drawEntities(ctx) {
  for (const e of game.entities) {
    const screenX = e.worldX - game.distancePx + TURKEY_X;
    if (screenX < -200 || screenX > WORLD.width + 80) continue;
    if (e.kind === 'cornrow') drawCornRow(ctx, screenX);
    else if (e.kind === 'fence') drawFence(ctx, screenX + e.width / 2, WORLD.groundY);
    else if (e.kind === 'hay') drawHayBale(ctx, screenX + e.width / 2, WORLD.groundY);
    else if (e.kind === 'oven') drawOven(ctx, screenX + e.width / 2, WORLD.groundY);
    else if (e.kind === 'corn' && !e.taken) drawCorn(ctx, screenX + 13, WORLD.groundY - 58, game.frame * 0.3);
    else if (e.kind === 'pie' && !e.taken) drawPie(ctx, screenX + 13, WORLD.groundY - 54, game.frame * 0.3);
  }
  // The Freedom Woods gate near the end of the run.
  const gateX = ESCAPE_PX - game.distancePx + TURKEY_X + 190;
  if (gateX > -140 && gateX < WORLD.width + 200) drawWoodsGate(ctx, gateX, WORLD.groundY);
}

function drawFarmerAndTurkey(ctx) {
  const farmerX = farmerScreenX();
  if (farmerX > -70) {
    drawFarmer(ctx, farmerX, WORLD.groundY, game.frame, game.windupUntil > 0);
  } else {
    // Off-screen but coming: dust and a hat tip at the edge warn you.
    ctx.fillStyle = 'rgba(120, 84, 40, 0.5)';
    ctx.beginPath();
    ctx.arc(12, WORLD.groundY - 16, 13 + Math.sin(game.frame * 0.7) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const k of game.knives) drawCarvingKnife(ctx, k.x, k.y, Math.sin(k.spin) * 0.45);

  const blink = game.time < game.invulnerableUntil && Math.floor(game.time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  const flapping = !turkey.grounded && turkey.flapped;
  drawTurkey(ctx, TURKEY_X, turkey.y, game.frame, turkey.ducking && turkey.grounded, flapping);
  ctx.restore();

  if (game.hidden) {
    ctx.fillStyle = 'rgba(38, 84, 24, 0.92)';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN!', TURKEY_X, turkey.y - 92);
  }
}

function drawParticles(ctx) {
  for (const p of game.particles) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'feather') {
      ctx.fillStyle = '#c96a24';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = '#d98a30';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(150, 110, 60, 0.7)';
      ctx.beginPath();
      ctx.arc(0, 0, 6 * fade + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawHud(ctx) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.78)';
  ctx.fillRect(0, 0, WORLD.width, 54);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + Math.floor(game.score), 16, 35);
  ctx.fillText('DIST ' + Math.floor(meters()) + ' m', 216, 35);

  // Progress to the woods.
  const progress = Math.min(1, meters() / WORLD.escapeMeters);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.fillRect(386, 20, 240, 13);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(386, 20, 240 * progress, 13);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('WOODS ' + WORLD.escapeMeters + ' m', 386, 48);

  // Feathers = lives.
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(664 + i * 30, 26);
    ctx.rotate(-0.5);
    ctx.fillStyle = i < game.feathers ? '#e07b24' : 'rgba(255,243,214,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Farmer proximity meter.
  ctx.fillStyle = '#fff3d6';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('FARMER', 772, 48);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.fillRect(772, 14, 172, 13);
  ctx.fillStyle = game.gap < 7 ? '#e83a26' : game.gap < 14 ? '#f2a234' : '#7ec850';
  ctx.fillRect(772, 14, 172 * (game.gap / MAX_GAP), 13);

  if (game.gap < 7 && game.state === 'playing') {
    ctx.fillStyle = 'rgba(214, 40, 20, ' + (0.1 + 0.07 * Math.sin(game.time * 9)) + ')';
    ctx.fillRect(0, 54, WORLD.width, WORLD.height - 54);
    ctx.fillStyle = '#a31208';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", WORLD.width / 2, 84);
  }
  if (game.windupUntil > 0) {
    ctx.fillStyle = '#a31208';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KNIFE INCOMING!', WORLD.width / 2, 112);
  }
  if (game.time < game.stageBannerUntil && game.state === 'playing') {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.65)';
    ctx.fillRect(WORLD.width / 2 - 190, 128, 380, 44);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 23px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(stageName(meters()), WORLD.width / 2, 158);
  }
  if (paused) {
    ctx.fillStyle = 'rgba(20, 10, 2, 0.55)';
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', WORLD.width / 2, WORLD.height / 2);
  }
}

function drawTitle(ctx) {
  drawBackground(ctx, game.time * 30, 60);
  ctx.fillStyle = '#66400f';
  ctx.fillRect(0, WORLD.groundY, WORLD.width, WORLD.height - WORLD.groundY);
  drawTurkey(ctx, 330, WORLD.groundY, game.time * 10, false, false);
  drawFarmer(ctx, 180, WORLD.groundY, game.time * 10, false);
  drawOven(ctx, 700, WORLD.groundY);
  drawPumpkin(ctx, 620, WORLD.height - 16, 1.1);
  drawPumpkin(ctx, 770, WORLD.height - 16, 0.85);

  ctx.fillStyle = 'rgba(43, 24, 8, 0.82)';
  ctx.fillRect(180, 56, 600, 208);
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  ctx.strokeRect(180, 56, 600, 208);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 57px Georgia, serif';
  ctx.fillText('TURKEY RUN', WORLD.width / 2, 128);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('★ GREAT ESCAPE ★', WORLD.width / 2, 166);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Dinner is at six. The farmer has a knife, an oven', WORLD.width / 2, 202);
  ctx.fillText('and a head start. The Freedom Woods are 1,500 m away.', WORLD.width / 2, 226);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 18px Georgia, serif';
  if (Math.floor(game.time * 1.6) % 2 === 0) {
    ctx.fillText('PRESS SPACE OR TAP TO RUN!', WORLD.width / 2, 252);
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Jump fences and ovens · flap twice in the air · duck the knives · hide in the corn rows', WORLD.width / 2, 496);
  if (game.best > 0) ctx.fillText('Best score so far: ' + game.best, WORLD.width / 2, 526);
}

function drawEnd(ctx, escaped) {
  drawBackground(ctx, game.distancePx, meters());
  drawEntities(ctx);
  if (!escaped) {
    drawFarmer(ctx, TURKEY_X - 58, WORLD.groundY, game.frame, false);
    ctx.save();
    ctx.translate(TURKEY_X + 8, WORLD.groundY - 66);
    ctx.rotate(Math.PI * 0.92);
    drawTurkey(ctx, 0, 0, 0, false, false);
    ctx.restore();
  } else {
    drawTurkey(ctx, TURKEY_X, WORLD.groundY, game.time * 10, false, false);
  }
  ctx.fillStyle = 'rgba(24, 12, 3, 0.6)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.fillStyle = 'rgba(43, 24, 8, 0.92)';
  ctx.fillRect(230, 92, 500, 300);
  ctx.strokeStyle = escaped ? '#7ec850' : '#e83a26';
  ctx.lineWidth = 3;
  ctx.strokeRect(230, 92, 500, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#a5e884' : '#ff9a8a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', WORLD.width / 2, 168);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'You made the woods, feathers and all. No gravy today.'
      : 'The farmer got his Thanksgiving after all...',
    WORLD.width / 2, 206
  );
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Score: ' + Math.floor(game.score), WORLD.width / 2, 254);
  ctx.fillText('Distance: ' + Math.floor(meters()) + ' m of ' + WORLD.escapeMeters + ' m', WORLD.width / 2, 286);
  ctx.fillText('Corn eaten: ' + game.cornEaten + ' · Near misses: ' + game.nearMisses, WORLD.width / 2, 318);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 19px Georgia, serif';
  if (Math.floor(game.time * 1.6) % 2 === 0) {
    ctx.fillText('PRESS SPACE OR TAP TO RUN AGAIN', WORLD.width / 2, 362);
  }
}

function render(ctx) {
  ctx.save();
  if (game.time < game.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
  }
  if (game.state === 'title') {
    drawTitle(ctx);
  } else if (game.state === 'playing') {
    drawBackground(ctx, game.distancePx, meters());
    drawEntities(ctx);
    drawFarmerAndTurkey(ctx);
    drawParticles(ctx);
    drawHud(ctx);
  } else {
    drawEnd(ctx, game.state === 'escaped');
    drawParticles(ctx);
  }
  ctx.restore();
}

// ------------------------------------------------------------------- loop --

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let lastStamp = 0;

function frameLoop(stamp) {
  const dt = Math.min(0.033, lastStamp ? (stamp - lastStamp) / 1000 : 0.016);
  lastStamp = stamp;
  if (game.state === 'title') game.time += dt;
  if (game.state === 'playing' && !paused) updatePlaying(dt);
  if (game.state === 'caught' || game.state === 'escaped') {
    game.time += dt;
    updateParticles(dt);
  }
  render(ctx);
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);

// ----------------------------------------------------------------- input --

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
    event.preventDefault();
    if (!event.repeat) doJump();
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    event.preventDefault();
    keysDown.duck = true;
  } else if (event.code === 'KeyP') {
    if (game.state === 'playing') paused = !paused;
  } else if (event.code === 'KeyM') {
    SoundBox.toggleMuted();
  } else if (event.code === 'Enter') {
    if (game.state !== 'playing') doJump();
  }
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowDown' || event.code === 'KeyS') keysDown.duck = false;
});

canvas.addEventListener('mousedown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const y = (event.clientY - rect.top) / rect.height;
  if (y > 0.72 && game.state === 'playing') keysDown.duck = true;
  else doJump();
});
window.addEventListener('mouseup', () => { keysDown.duck = false; });

canvas.addEventListener('touchstart', (event) => {
  event.preventDefault();
  const touch = event.changedTouches[0];
  const rect = canvas.getBoundingClientRect();
  const y = (touch.clientY - rect.top) / rect.height;
  if (y > 0.72 && game.state === 'playing') keysDown.duck = true;
  else doJump();
}, { passive: false });
canvas.addEventListener('touchend', (event) => {
  event.preventDefault();
  keysDown.duck = false;
}, { passive: false });

// A small handle so the maker can play-test and screenshot the game.
window.TurkeyRun = {
  start: () => resetRun(),
  state: () => ({
    state: game.state,
    meters: Math.floor(meters()),
    score: Math.floor(game.score),
    feathers: game.feathers,
    gap: Math.round(game.gap * 10) / 10,
    speed: Math.round(game.speed),
    entities: game.entities.length,
    knives: game.knives.length,
  }),
  setMeters: (m) => { game.distancePx = m * WORLD.pixelsPerMeter; },
  setGap: (g) => { game.gap = g; },
  setFeathers: (n) => { game.feathers = n; },
  jump: () => doJump(),
  duck: (on) => { keysDown.duck = !!on; },
};
