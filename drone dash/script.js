const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const hud = document.getElementById("hud");
const scoreValue = document.getElementById("score-value");
const ringsValue = document.getElementById("rings-value");
const timerValue = document.getElementById("timer-value");
const batteryValue = document.getElementById("battery-value");
const batteryFill = document.getElementById("battery-fill");
const batteryMeter = document.querySelector(".battery-meter");

let width = 0;
let height = 0;
let pixelRatio = 1;
let gameStarted = false;
let elapsedTime = 0;
let previousTimestamp = 0;
let missionElapsedTime = 0;

const stars = [];
const skyline = [];
const rings = [];
const collectionBursts = [];
const activeKeys = new Set();
let score = 0;
let collectedRings = 0;
let batteryPercent = 100;
let ringsInitialized = false;
const drone = {
  x: 0,
  y: 0,
  velocityX: 0,
  velocityY: 0,
  tilt: 0,
  rotorPhase: 0,
  scale: 1,
  initialized: false,
};

const movementKeys = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "KeyA",
  "KeyD",
  "KeyW",
  "KeyS",
]);

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const previousWidth = width;
  const previousHeight = height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  createStars();
  createSkyline();

  if (!drone.initialized) {
    drone.x = width * 0.5;
    drone.y = height * 0.52;
    drone.initialized = true;
  } else if (previousWidth > 0 && previousHeight > 0) {
    drone.x = (drone.x / previousWidth) * width;
    drone.y = (drone.y / previousHeight) * height;
  }

  drone.scale = Math.max(
    0.72,
    Math.min(1.05, Math.min(width / 900, height / 700)),
  );
  clampDronePosition();
  resizeRings();
}

function createStars() {
  stars.length = 0;
  const starCount = Math.max(45, Math.round((width * height) / 9000));

  for (let index = 0; index < starCount; index += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.68,
      radius: randomBetween(0.35, 1.35),
      alpha: randomBetween(0.15, 0.72),
      speed: randomBetween(2, 10),
    });
  }
}

function createSkyline() {
  skyline.length = 0;
  let x = -20;

  while (x < width + 60) {
    const buildingWidth = randomBetween(38, 92);
    skyline.push({
      x,
      width: buildingWidth,
      height: randomBetween(height * 0.09, height * 0.27),
      antenna: Math.random() > 0.72,
      litWindows: Math.floor(randomBetween(2, 8)),
    });
    x += buildingWidth + randomBetween(3, 12);
  }
}

function createRings() {
  rings.length = 0;
  const ringCount = Math.max(3, Math.min(5, Math.round(width / 260)));

  for (let index = 0; index < ringCount; index += 1) {
    rings.push({
      x: randomBetween(width * 0.18, width * 0.82),
      y: randomBetween(height * 0.18, height * 0.72),
      radius: 52,
      phase: randomBetween(0, Math.PI * 2),
      active: true,
      respawnTimer: 0,
    });
  }

  ringsInitialized = true;
}

function resizeRings() {
  if (!ringsInitialized) {
    createRings();
    return;
  }

  const previousWidth = rings._previousWidth || width;
  const previousHeight = rings._previousHeight || height;

  for (const ring of rings) {
    ring.x = (ring.x / previousWidth) * width;
    ring.y = (ring.y / previousHeight) * height;
  }

  rings._previousWidth = width;
  rings._previousHeight = height;
}

function drawSky() {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#03050d");
  gradient.addColorStop(0.48, "#0c1631");
  gradient.addColorStop(0.72, "#182346");
  gradient.addColorStop(1, "#080c18");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(
    width * 0.68,
    height * 0.45,
    0,
    width * 0.68,
    height * 0.45,
    width * 0.5,
  );
  glow.addColorStop(0, "rgba(67, 124, 174, 0.18)");
  glow.addColorStop(0.48, "rgba(38, 72, 122, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);
}

function drawStars(deltaTime) {
  for (const star of stars) {
    star.x -= star.speed * deltaTime * (gameStarted ? 2.4 : 0.45);
    if (star.x < -4) {
      star.x = width + 4;
    }

    const pulse = 0.72 + Math.sin(elapsedTime * 1.8 + star.x) * 0.28;
    context.globalAlpha = star.alpha * pulse;
    context.fillStyle = "#d9f9ff";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawClouds() {
  const cloudOffset = (elapsedTime * (gameStarted ? 16 : 5)) % (width + 260);

  context.save();
  context.globalAlpha = 0.055;
  context.fillStyle = "#89d8ff";

  for (let index = -1; index < 4; index += 1) {
    const x = index * (width / 3 + 180) - cloudOffset;
    const y = height * (0.28 + (index % 2) * 0.12);
    context.beginPath();
    context.ellipse(x, y, 140, 24, 0, 0, Math.PI * 2);
    context.ellipse(x + 95, y - 8, 112, 19, 0, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

function drawSkyline() {
  const baseY = height * 0.84;
  const drift = (elapsedTime * (gameStarted ? 12 : 2)) % 180;

  context.fillStyle = "#080d1a";
  context.beginPath();
  context.moveTo(0, height);

  for (const building of skyline) {
    const x = building.x - drift;
    const top = baseY - building.height;
    context.lineTo(x, baseY);
    context.lineTo(x, top);
    context.lineTo(x + building.width, top);
    context.lineTo(x + building.width, baseY);

    if (building.antenna) {
      context.lineTo(x + building.width * 0.5, top - 22);
      context.lineTo(x + building.width * 0.5, top);
    }
  }

  context.lineTo(width, height);
  context.closePath();
  context.fill();

  context.save();
  context.fillStyle = "rgba(92, 242, 242, 0.34)";
  for (const building of skyline) {
    const x = building.x - drift;
    const top = baseY - building.height;
    for (let row = 0; row < building.litWindows; row += 1) {
      const windowX = x + 10 + (row % 3) * 18;
      const windowY = top + 16 + Math.floor(row / 3) * 24;
      context.fillRect(windowX, windowY, 5, 8);
    }
  }
  context.restore();

  const horizon = context.createLinearGradient(0, baseY - 80, 0, height);
  horizon.addColorStop(0, "rgba(92, 242, 242, 0)");
  horizon.addColorStop(0.55, "rgba(92, 242, 242, 0.09)");
  horizon.addColorStop(1, "rgba(92, 242, 242, 0.18)");
  context.fillStyle = horizon;
  context.fillRect(0, baseY - 80, width, height - baseY + 80);
}

function drawGrid() {
  const horizon = height * 0.84;
  const gridOffset = (elapsedTime * (gameStarted ? 44 : 7)) % 45;

  context.save();
  context.strokeStyle = "rgba(92, 242, 242, 0.11)";
  context.lineWidth = 1;

  for (let y = horizon + gridOffset; y < height; y += 45) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  for (let x = -width; x < width * 2; x += 90) {
    context.beginPath();
    context.moveTo(width / 2, horizon);
    context.lineTo(x, height);
    context.stroke();
  }

  context.restore();
}

function drawRings() {
  for (const ring of rings) {
    if (!ring.active) {
      continue;
    }

    const pulse = 1 + Math.sin(elapsedTime * 3.2 + ring.phase) * 0.055;
    const radius = ring.radius * drone.scale * pulse;
    const rotation = elapsedTime * 0.34 + ring.phase;

    context.save();
    context.translate(ring.x, ring.y);
    context.rotate(rotation);
    context.scale(1, 0.72);

    context.strokeStyle = "rgba(92, 242, 242, 0.14)";
    context.lineWidth = 20 * drone.scale;
    context.shadowColor = "#5cf2f2";
    context.shadowBlur = 28;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();

    context.strokeStyle = "#5cf2f2";
    context.lineWidth = 4 * drone.scale;
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.stroke();

    context.strokeStyle = "rgba(255, 255, 255, 0.72)";
    context.lineWidth = 1.5 * drone.scale;
    context.shadowBlur = 8;
    context.beginPath();
    context.arc(0, 0, radius - 7 * drone.scale, 0, Math.PI * 2);
    context.stroke();

    context.restore();

    context.save();
    context.translate(ring.x, ring.y);
    context.fillStyle = "rgba(92, 242, 242, 0.08)";
    context.shadowColor = "#5cf2f2";
    context.shadowBlur = 18;
    context.beginPath();
    context.arc(0, 0, 7 * drone.scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

function createCollectionBurst(ring) {
  for (let index = 0; index < 22; index += 1) {
    const angle = (index / 22) * Math.PI * 2 + randomBetween(-0.12, 0.12);
    const speed = randomBetween(55, 145);
    collectionBursts.push({
      x: ring.x,
      y: ring.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      age: 0,
      lifetime: randomBetween(0.45, 0.78),
      size: randomBetween(1.8, 4.2),
    });
  }

  collectionBursts.push({
    x: ring.x,
    y: ring.y,
    age: 0,
    lifetime: 0.55,
    size: 0,
    shockwave: true,
  });
}

function updateRings(deltaTime) {
  if (!gameStarted) {
    return;
  }

  for (const ring of rings) {
    if (!ring.active) {
      ring.respawnTimer -= deltaTime;
      if (ring.respawnTimer <= 0) {
        ring.x = randomBetween(width * 0.12, width * 0.88);
        ring.y = randomBetween(height * 0.16, height * 0.72);
        ring.phase = randomBetween(0, Math.PI * 2);
        ring.active = true;
      }
      continue;
    }

    const distanceX = drone.x - ring.x;
    const distanceY = drone.y - ring.y;
    const distance = Math.hypot(distanceX, distanceY);
    const collectionRadius = ring.radius * drone.scale * 0.55;

    if (distance <= collectionRadius) {
      ring.active = false;
      ring.respawnTimer = 1.35;
      score += 100;
      collectedRings += 1;
      scoreValue.textContent = String(score).padStart(4, "0");
      ringsValue.textContent = String(collectedRings);
      scoreValue.classList.remove("is-bumped");
      void scoreValue.offsetWidth;
      scoreValue.classList.add("is-bumped");
      createCollectionBurst(ring);
    }
  }

  for (let index = collectionBursts.length - 1; index >= 0; index -= 1) {
    const particle = collectionBursts[index];
    particle.age += deltaTime;

    if (particle.age >= particle.lifetime) {
      collectionBursts.splice(index, 1);
      continue;
    }

    if (!particle.shockwave) {
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;
      particle.velocityX *= Math.exp(-deltaTime * 2.4);
      particle.velocityY *= Math.exp(-deltaTime * 2.4);
    }
  }
}

function formatMissionTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function updateHud(deltaTime) {
  if (!gameStarted) {
    return;
  }

  missionElapsedTime += deltaTime;
  timerValue.textContent = formatMissionTime(missionElapsedTime);
  batteryPercent = Math.max(0, 100 - missionElapsedTime * 0.2);
  const displayedBattery = Math.ceil(batteryPercent);
  batteryValue.textContent = `${displayedBattery}%`;
  batteryFill.style.width = `${batteryPercent}%`;
  batteryMeter.setAttribute("aria-valuenow", String(displayedBattery));
}

function drawCollectionBursts() {
  for (const particle of collectionBursts) {
    const progress = particle.age / particle.lifetime;
    context.save();
    context.globalAlpha = 1 - progress;

    if (particle.shockwave) {
      context.strokeStyle = "#5cf2f2";
      context.lineWidth = 4 * (1 - progress);
      context.shadowColor = "#5cf2f2";
      context.shadowBlur = 20;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        12 + progress * 85 * drone.scale,
        0,
        Math.PI * 2,
      );
      context.stroke();
    } else {
      context.fillStyle = progress < 0.35 ? "#ffffff" : "#ffbf47";
      context.shadowColor = "#ffbf47";
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        particle.size * (1 - progress * 0.55),
        0,
        Math.PI * 2,
      );
      context.fill();
    }

    context.restore();
  }
}

function getMovementInput() {
  const left = activeKeys.has("ArrowLeft") || activeKeys.has("KeyA");
  const right = activeKeys.has("ArrowRight") || activeKeys.has("KeyD");
  const up = activeKeys.has("ArrowUp") || activeKeys.has("KeyW");
  const down = activeKeys.has("ArrowDown") || activeKeys.has("KeyS");

  let x = Number(right) - Number(left);
  let y = Number(down) - Number(up);

  if (x !== 0 && y !== 0) {
    const diagonalScale = 1 / Math.sqrt(2);
    x *= diagonalScale;
    y *= diagonalScale;
  }

  return { x, y };
}

function clampDronePosition() {
  const marginX = 58 * drone.scale;
  const marginY = 38 * drone.scale;
  drone.x = Math.max(marginX, Math.min(width - marginX, drone.x));
  drone.y = Math.max(marginY, Math.min(height - marginY, drone.y));
}

function updateDrone(deltaTime) {
  if (!gameStarted) {
    return;
  }

  const input = getMovementInput();
  const maximumSpeed = 430;
  const targetVelocityX = input.x * maximumSpeed;
  const targetVelocityY = input.y * maximumSpeed;
  const hasInput = input.x !== 0 || input.y !== 0;
  const response = 1 - Math.exp(-deltaTime * (hasInput ? 5.8 : 8));

  if (hasInput) {
    drone.velocityX +=
      (targetVelocityX - drone.velocityX) * response;
    drone.velocityY +=
      (targetVelocityY - drone.velocityY) * response;
  } else {
    drone.velocityX *= Math.exp(-deltaTime * 8);
    drone.velocityY *= Math.exp(-deltaTime * 8);
  }

  drone.x += drone.velocityX * deltaTime;
  drone.y += drone.velocityY * deltaTime;
  clampDronePosition();

  if (drone.x <= 58 * drone.scale || drone.x >= width - 58 * drone.scale) {
    drone.velocityX = 0;
  }
  if (drone.y <= 38 * drone.scale || drone.y >= height - 38 * drone.scale) {
    drone.velocityY = 0;
  }

  const targetTilt =
    (drone.velocityX / maximumSpeed) * 0.16 -
    (drone.velocityY / maximumSpeed) * 0.035;
  drone.tilt += (targetTilt - drone.tilt) * response;
  drone.rotorPhase += deltaTime * (26 + Math.abs(drone.velocityX) * 0.035);
}

function drawDrone() {
  const hoverOffset = Math.sin(elapsedTime * 3.2) * 3;
  const rotorGlow = 0.55 + Math.sin(drone.rotorPhase * 0.7) * 0.18;

  context.save();
  context.translate(drone.x, drone.y + hoverOffset);
  context.rotate(drone.tilt);
  context.scale(drone.scale, drone.scale);

  context.save();
  context.globalAlpha = 0.26;
  context.fillStyle = "#5cf2f2";
  context.shadowColor = "#5cf2f2";
  context.shadowBlur = 25;
  context.beginPath();
  context.ellipse(0, 20, 58, 13, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.strokeStyle = "#25344a";
  context.lineWidth = 7;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-22, -7);
  context.lineTo(-46, -18);
  context.moveTo(22, -7);
  context.lineTo(46, -18);
  context.moveTo(-20, 8);
  context.lineTo(-43, 20);
  context.moveTo(20, 8);
  context.lineTo(43, 20);
  context.stroke();

  context.strokeStyle = "#75dce9";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-22, -7);
  context.lineTo(-46, -18);
  context.moveTo(22, -7);
  context.lineTo(46, -18);
  context.moveTo(-20, 8);
  context.lineTo(-43, 20);
  context.moveTo(20, 8);
  context.lineTo(43, 20);
  context.stroke();

  const rotorPositions = [
    [-48, -20],
    [48, -20],
    [-45, 22],
    [45, 22],
  ];

  context.save();
  context.strokeStyle = "rgba(92, 242, 242, 0.78)";
  context.lineWidth = 2;
  context.shadowColor = "#5cf2f2";
  context.shadowBlur = 13 * rotorGlow;

  for (const [rotorX, rotorY] of rotorPositions) {
    context.save();
    context.translate(rotorX, rotorY);
    context.rotate(drone.rotorPhase);
    context.beginPath();
    context.moveTo(-20, 0);
    context.lineTo(20, 0);
    context.stroke();
    context.restore();

    context.fillStyle = "#5cf2f2";
    context.beginPath();
    context.arc(rotorX, rotorY, 4, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  const bodyGradient = context.createLinearGradient(-35, -20, 35, 24);
  bodyGradient.addColorStop(0, "#d8f4f7");
  bodyGradient.addColorStop(0.38, "#79bac6");
  bodyGradient.addColorStop(1, "#1b3549");
  context.fillStyle = bodyGradient;
  context.shadowColor = "rgba(92, 242, 242, 0.45)";
  context.shadowBlur = 18;
  context.beginPath();
  context.moveTo(-30, -11);
  context.quadraticCurveTo(-22, -24, -5, -23);
  context.lineTo(20, -17);
  context.quadraticCurveTo(34, -10, 31, 8);
  context.quadraticCurveTo(22, 23, 2, 22);
  context.lineTo(-19, 17);
  context.quadraticCurveTo(-35, 10, -30, -11);
  context.closePath();
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = "#091929";
  context.beginPath();
  context.moveTo(-17, -10);
  context.quadraticCurveTo(-7, -20, 11, -14);
  context.quadraticCurveTo(23, -8, 19, 5);
  context.quadraticCurveTo(10, 14, -6, 12);
  context.quadraticCurveTo(-21, 8, -17, -10);
  context.closePath();
  context.fill();

  const cameraGradient = context.createRadialGradient(-5, -3, 1, -5, -3, 12);
  cameraGradient.addColorStop(0, "#c7ffff");
  cameraGradient.addColorStop(0.25, "#5cf2f2");
  cameraGradient.addColorStop(1, "#0d778c");
  context.fillStyle = cameraGradient;
  context.beginPath();
  context.arc(-5, -2, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffbf47";
  context.shadowColor = "#ffbf47";
  context.shadowBlur = 10;
  context.fillRect(-24, 7, 7, 3);
  context.fillRect(17, 7, 7, 3);

  context.restore();
}

function render(timestamp) {
  const deltaTime = previousTimestamp
    ? Math.min((timestamp - previousTimestamp) / 1000, 0.05)
    : 0;
  previousTimestamp = timestamp;
  elapsedTime += deltaTime;

  drawSky();
  drawStars(deltaTime);
  drawClouds();
  drawSkyline();
  drawGrid();
  drawRings();
  updateDrone(deltaTime);
  updateRings(deltaTime);
  updateHud(deltaTime);
  drawDrone();
  drawCollectionBursts();

  window.requestAnimationFrame(render);
}

function startGame() {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  titleScreen.classList.add("is-hidden");
  hud.classList.add("is-visible");
  hud.setAttribute("aria-hidden", "false");
  titleScreen.setAttribute("aria-hidden", "true");
}

startButton.addEventListener("click", startGame);

window.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !gameStarted) {
    event.preventDefault();
    startGame();
  }

  if (movementKeys.has(event.code)) {
    event.preventDefault();
    activeKeys.add(event.code);
  }
});

window.addEventListener("keyup", (event) => {
  if (movementKeys.has(event.code)) {
    event.preventDefault();
    activeKeys.delete(event.code);
  }
});

window.addEventListener("blur", () => activeKeys.clear());

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
window.requestAnimationFrame(render);

window.droneDash = {
  getState() {
    return {
      x: drone.x,
      y: drone.y,
      velocityX: drone.velocityX,
      velocityY: drone.velocityY,
      scale: drone.scale,
      score,
      collectedRings,
      missionElapsedTime,
      batteryPercent,
      rings: rings.map((ring) => ({
        x: ring.x,
        y: ring.y,
        active: ring.active,
      })),
    };
  },
};
