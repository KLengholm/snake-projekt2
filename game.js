// Snake - klassisk variant
const COLS = 24;
const ROWS = 24;
const CELL = 20;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = COLS * CELL;
canvas.height = ROWS * CELL;

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySub = document.getElementById("overlay-sub");

let snake, dir, nextDir, food, score, best, state, tickMs, lastTick;

best = Number(localStorage.getItem("snake_best") || 0);
bestEl.textContent = String(best);

function reset() {
  const cx = Math.floor(COLS / 2);
  const cy = Math.floor(ROWS / 2);
  snake = [
    { x: cx - 1, y: cy },
    { x: cx, y: cy },
    { x: cx + 1, y: cy },
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  tickMs = 110;
  scoreEl.textContent = "0";
  placeFood();
  state = "ready";
  showOverlay("SNAKE", "Tryck mellanslag för att börja");
}

function placeFood() {
  while (true) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    if (!snake.some(s => s.x === x && s.y === y)) {
      food = { x, y };
      return;
    }
  }
}

function showOverlay(title, sub) {
  overlayTitle.textContent = title;
  overlaySub.textContent = sub;
  overlay.classList.remove("hidden");
}
function hideOverlay() { overlay.classList.add("hidden"); }

function step() {
  // Förhindra 180-graderssvängar
  if (nextDir.x !== -dir.x || nextDir.y !== -dir.y) {
    dir = nextDir;
  }

  const head = snake[snake.length - 1];
  const nx = head.x + dir.x;
  const ny = head.y + dir.y;

  // Kolla vägg
  if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
    gameOver();
    return;
  }
  // Kolla sig själv
  if (snake.some(s => s.x === nx && s.y === ny)) {
    gameOver();
    return;
  }

  snake.push({ x: nx, y: ny });

  // Mat?
  if (nx === food.x && ny === food.y) {
    score++;
    scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      bestEl.textContent = String(best);
      localStorage.setItem("snake_best", String(best));
    }
    // Lite snabbare för varje mat
    if (tickMs > 55) tickMs -= 2;
    placeFood();
  } else {
    snake.shift();
  }
}

function gameOver() {
  state = "gameover";
  showOverlay("SPELET ÄR SLUT", `Poäng: ${score} — Tryck mellanslag för nytt försök`);
}

function draw() {
  // Bakgrund
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Rutnät (svaga linjer)
  ctx.strokeStyle = "#15151c";
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(canvas.width, y * CELL + 0.5);
    ctx.stroke();
  }

  // Mat
  ctx.fillStyle = "#ff3b5c";
  ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);

  // Orm
  for (let i = 0; i < snake.length; i++) {
    const s = snake[i];
    const isHead = i === snake.length - 1;
    ctx.fillStyle = isHead ? "#3a6df0" : "#2452c4";
    ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
  }
}

function loop(t) {
  if (state === "playing") {
    if (!lastTick) lastTick = t;
    if (t - lastTick >= tickMs) {
      step();
      lastTick = t;
    }
  }
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener("keydown", (e) => {
  if (e.key === " ") {
    e.preventDefault();
    if (state === "ready") {
      state = "playing";
      lastTick = 0;
      hideOverlay();
    } else if (state === "playing") {
      state = "paused";
      showOverlay("PAUSAD", "Tryck mellanslag för att fortsätta");
    } else if (state === "paused") {
      state = "playing";
      lastTick = 0;
      hideOverlay();
    } else if (state === "gameover") {
      reset();
    }
    return;
  }
  if (state !== "playing") return;
  if (e.key === "ArrowLeft")  nextDir = { x: -1, y: 0 };
  if (e.key === "ArrowRight") nextDir = { x: 1,  y: 0 };
  if (e.key === "ArrowUp")    nextDir = { x: 0,  y: -1 };
  if (e.key === "ArrowDown")  nextDir = { x: 0,  y: 1 };
});

reset();
requestAnimationFrame(loop);
