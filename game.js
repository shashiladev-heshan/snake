const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE = 20;
const COLS = canvas.width / TILE;
const ROWS = canvas.height / TILE;

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

let snake, direction, nextDirection, food, score, highScore, gameLoop, paused, running;

highScore = 0;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9,  y: 10 },
    { x: 8,  y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  paused = false;
  running = true;
  scoreEl.textContent = 0;
  spawnFood();
}

function spawnFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function update() {
  if (paused || !running) return;

  direction = { ...nextDirection };

  const head = {
    x: (snake[0].x + direction.x + COLS) % COLS,
    y: (snake[0].y + direction.y + ROWS) % ROWS,
  };

  // Self-collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = highScore;
    }
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  // Background
  ctx.fillStyle = '#0f0f23';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
    }
  }

  // Food
  ctx.fillStyle = '#e94560';
  ctx.beginPath();
  ctx.arc(
    food.x * TILE + TILE / 2,
    food.y * TILE + TILE / 2,
    TILE / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Snake
  snake.forEach((seg, i) => {
    const ratio = 1 - (i / snake.length) * 0.5;
    ctx.fillStyle = `rgba(78, 204, 163, ${ratio})`;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * TILE + 1,
      seg.y * TILE + 1,
      TILE - 2,
      TILE - 2,
      4
    );
    ctx.fill();
  });

  // Eyes on head
  const head = snake[0];
  ctx.fillStyle = '#0f0f23';
  const ex = direction.x === 1 ? 0.65 : direction.x === -1 ? 0.2 : 0.3;
  const ey1 = direction.y === 1 ? 0.65 : direction.y === -1 ? 0.2 : 0.3;
  const ey2 = direction.y === 1 ? 0.65 : direction.y === -1 ? 0.2 : 0.65;
  ctx.beginPath();
  ctx.arc(head.x * TILE + TILE * ex, head.y * TILE + TILE * ey1, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(head.x * TILE + TILE * (1 - ex), head.y * TILE + TILE * ey2, 2, 0, Math.PI * 2);
  ctx.fill();
}

function endGame() {
  running = false;
  clearInterval(gameLoop);
  pauseBtn.disabled = true;
  restartBtn.disabled = false;

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#e94560';
  ctx.font = 'bold 32px Segoe UI';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 16);
  ctx.fillStyle = '#aaa';
  ctx.font = '18px Segoe UI';
  ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
}

// Controls
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W':
      if (direction.y !== 1)  nextDirection = { x: 0, y: -1 }; break;
    case 'ArrowDown':  case 's': case 'S':
      if (direction.y !== -1) nextDirection = { x: 0, y: 1 };  break;
    case 'ArrowLeft':  case 'a': case 'A':
      if (direction.x !== 1)  nextDirection = { x: -1, y: 0 }; break;
    case 'ArrowRight': case 'd': case 'D':
      if (direction.x !== -1) nextDirection = { x: 1, y: 0 };  break;
    case ' ':
      if (running) togglePause();
      break;
  }
});

function togglePause() {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
  if (!paused) draw();
}

startBtn.addEventListener('click', () => {
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  restartBtn.disabled = false;
  init();
  draw();
  gameLoop = setInterval(update, 120);
});

pauseBtn.addEventListener('click', () => {
  if (running) togglePause();
});

restartBtn.addEventListener('click', () => {
  clearInterval(gameLoop);
  pauseBtn.disabled = false;
  pauseBtn.textContent = 'Pause';
  init();
  draw();
  gameLoop = setInterval(update, 120);
});

// Initial draw
ctx.fillStyle = '#0f0f23';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#4ecca3';
ctx.font = 'bold 20px Segoe UI';
ctx.textAlign = 'center';
ctx.fillText('Press Start to Play', canvas.width / 2, canvas.height / 2);
