const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const startOverlay = document.querySelector("#startOverlay");
const startButton = document.querySelector("#startButton");

const state = {
  width: 0,
  height: 0,
  keys: new Set(),
  lastTime: performance.now(),
  bullets: [],
  running: false,
};

const player = {
  x: 0,
  y: 0,
  speed: 320,
};

function resize() {
  const { innerWidth, innerHeight } = window;
  canvas.width = innerWidth;
  canvas.height = innerHeight - document.querySelector(".hud").offsetHeight;
  state.width = canvas.width;
  state.height = canvas.height;
  if (!player.x && !player.y) {
    player.x = state.width * 0.2;
    player.y = state.height * 0.7;
  }
}

function stickUnit() {
  const area = state.width * state.height;
  return Math.sqrt(area / 100) / 6;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function handleKeyDown(event) {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }
  if (!state.running && event.key === " ") {
    startGame();
    return;
  }
  if (event.key === " ") {
    shoot();
  } else {
    state.keys.add(event.key);
  }
}

function handleKeyUp(event) {
  state.keys.delete(event.key);
}

function shoot() {
  if (!state.running) {
    return;
  }
  const unit = stickUnit();
  const muzzleX = player.x + unit * 4.4;
  const muzzleY = player.y - unit * 3.1;
  const speed = state.width * 0.9;
  state.bullets.push({
    x: muzzleX,
    y: muzzleY,
    vx: speed,
    distance: 0,
  });
}

function update(dt) {
  const move = { x: 0, y: 0 };
  if (state.keys.has("ArrowUp")) move.y -= 1;
  if (state.keys.has("ArrowDown")) move.y += 1;
  if (state.keys.has("ArrowLeft")) move.x -= 1;
  if (state.keys.has("ArrowRight")) move.x += 1;

  if (move.x || move.y) {
    const magnitude = Math.hypot(move.x, move.y) || 1;
    player.x += (move.x / magnitude) * player.speed * dt;
    player.y += (move.y / magnitude) * player.speed * dt;
  }

  const unit = stickUnit();
  const margin = unit * 3;
  player.x = clamp(player.x, margin, state.width - margin);
  player.y = clamp(player.y, margin * 2, state.height - margin);

  const maxDistance = Math.min(state.width, state.height) / 3;
  state.bullets = state.bullets.filter((bullet) => {
    bullet.x += bullet.vx * dt;
    bullet.distance += bullet.vx * dt;
    return bullet.distance <= maxDistance;
  });
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, state.height);
  gradient.addColorStop(0, "#111824");
  gradient.addColorStop(1, "#06080c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, state.width, state.height);

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  const step = 60;
  for (let x = 0; x < state.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, state.height);
    ctx.stroke();
  }
  for (let y = 0; y < state.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(state.width, y);
    ctx.stroke();
  }
}

function drawStickman() {
  const unit = stickUnit();
  const headRadius = unit;
  const neckLength = unit * 1.6;
  const legLength = unit * 2.4;
  const shoulderY = player.y - unit * 2.2;
  const neckTopY = player.y - unit * 3.4;

  ctx.lineCap = "round";
  ctx.lineWidth = unit * 0.4;
  ctx.strokeStyle = "#f2f5f8";

  ctx.beginPath();
  ctx.arc(player.x, neckTopY - headRadius, headRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(player.x, neckTopY);
  ctx.lineTo(player.x, neckTopY + neckLength);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(player.x - unit * 0.5, player.y);
  ctx.lineTo(player.x - unit * 0.5, player.y + legLength);
  ctx.moveTo(player.x + unit * 0.5, player.y);
  ctx.lineTo(player.x + unit * 0.5, player.y + legLength);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(player.x, shoulderY);
  ctx.lineTo(player.x + unit * 2.2, shoulderY - unit * 0.2);
  ctx.lineTo(player.x + unit * 3.4, shoulderY - unit * 0.6);
  ctx.stroke();

  drawGun(unit, player.x + unit * 3.4, shoulderY - unit * 0.6);
}

function drawGun(unit, gunX, gunY) {
  ctx.fillStyle = "#272b33";
  ctx.strokeStyle = "#5d6672";
  ctx.lineWidth = unit * 0.2;

  ctx.beginPath();
  ctx.roundRect(gunX, gunY - unit * 0.3, unit * 1.2, unit * 0.45, unit * 0.1);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(gunX + unit * 0.4, gunY + unit * 0.1, unit * 0.4, unit * 0.6, unit * 0.12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#b7c2d0";
  ctx.fillRect(gunX + unit * 0.9, gunY - unit * 0.2, unit * 0.15, unit * 0.2);
}

function drawBullets() {
  const unit = stickUnit();
  ctx.strokeStyle = "#ffd96a";
  ctx.lineWidth = unit * 0.2;
  ctx.lineCap = "round";
  const dashLength = unit * 0.9;
  state.bullets.forEach((bullet) => {
    ctx.beginPath();
    ctx.moveTo(bullet.x, bullet.y);
    ctx.lineTo(bullet.x + dashLength, bullet.y);
    ctx.stroke();
  });
}

function render(timestamp) {
  const dt = Math.min((timestamp - state.lastTime) / 1000, 0.05);
  state.lastTime = timestamp;

  if (state.running) {
    update(dt);
  }

  drawBackground();
  drawStickman();
  drawBullets();

  requestAnimationFrame(render);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
startButton.addEventListener("click", startGame);
startOverlay.addEventListener("click", (event) => {
  if (event.target === startOverlay) {
    startGame();
  }
});

resize();
requestAnimationFrame(render);

function startGame() {
  if (state.running) {
    return;
  }
  state.running = true;
  state.lastTime = performance.now();
  startOverlay.classList.add("is-hidden");
}
