const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const titleScreen = document.getElementById("title-screen");
const startButton = document.getElementById("start-button");
const hud = document.getElementById("hud");

let width = 0;
let height = 0;
let pixelRatio = 1;
let gameStarted = false;
let elapsedTime = 0;
let previousTimestamp = 0;

const stars = [];
const skyline = [];

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = bounds.width;
  height = bounds.height;

  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  createStars();
  createSkyline();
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
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
window.requestAnimationFrame(render);
