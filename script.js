const player = document.getElementById("player");
const game = document.querySelector(".game");
const background = document.querySelector(".background");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const gameOverEl = document.getElementById("game-over");
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const recordEl = document.getElementById("record");

// Botões da tela Sobre
const aboutBtn = document.getElementById("about-btn");
const aboutScreen = document.getElementById("about-screen");
const closeAbout = document.getElementById("close-about");

let isJumping = false;
let isGameOver = false;
let isGameStarted = false;
let playerY = 0;
let velocityY = 0;
let gravity = 0.6;
let jumpForce = 12;
let groundY = 30;
let score = 0;
let level = 1;
let record = localStorage.getItem("record") || 0;
let gameSpeed = 5;
let obstacles = [];
let lastObstacleTime = 0;
let obstacleDelay = 1500;

recordEl.textContent = "Recorde: " + record;

// -------- Funções --------
function jump() {
  if (!isGameStarted || isGameOver) return;
  if (!isJumping) {
    isJumping = true;
    velocityY = jumpForce;
  }
}

function createObstacle() {
  const obstacle = document.createElement("div");
  obstacle.classList.add("obstacle");
  obstacle.x = 800;
  obstacle.style.right = "-60px";
  game.appendChild(obstacle);
  obstacles.push(obstacle);
}

function updateGame() {
  if (!isGameStarted || isGameOver) return;

  velocityY -= gravity;
  playerY += velocityY;
  if (playerY <= 0) {
    playerY = 0;
    isJumping = false;
  }
  player.style.bottom = groundY + playerY + "px";

  if (performance.now() - lastObstacleTime > obstacleDelay) {
    createObstacle();
    lastObstacleTime = performance.now();
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= gameSpeed;
    obs.style.right = 800 - obs.x + "px";

    const playerBottom = parseInt(window.getComputedStyle(player).bottom);
    const obsLeft = obs.offsetLeft;

    if (obsLeft > 40 && obsLeft < 90 && playerBottom < 70) {
      gameOver();
    }

    if (obs.x < -60) {
      obs.remove();
      obstacles.splice(i, 1);
      score++;
      scoreEl.textContent = "Pontuação: " + score;

      if (score > record) {
        record = score;
        localStorage.setItem("record", record);
        recordEl.textContent = "Recorde: " + record;
      }

      if (score % 5 === 0) {
        level++;
        gameSpeed += 0.5;
        obstacleDelay = Math.max(700, obstacleDelay - 50);
        levelEl.textContent = "Nível: " + level;
      }
    }
  }

  requestAnimationFrame(updateGame);
}

// -------- Game Over --------
function gameOver() {
  isGameOver = true;
  background.classList.add("paused");
  gameOverEl.style.display = "flex";
}

// -------- Reiniciar --------
function restartGame() {
  isGameOver = false;
  score = 0;
  level = 1;
  gameSpeed = 5;
  obstacleDelay = 1500;
  playerY = 0;
  velocityY = 0;
  obstacles.forEach(o => o.remove());
  obstacles = [];
  scoreEl.textContent = "Pontuação: 0";
  levelEl.textContent = "Nível: 1";
  recordEl.textContent = "Recorde: " + record;
  gameOverEl.style.display = "none";
  background.classList.remove("paused");
  lastObstacleTime = performance.now();
  requestAnimationFrame(updateGame);
}

// -------- Iniciar o Jogo --------
function startGame() {
  startScreen.style.display = "none";
  isGameStarted = true;
  isGameOver = false;
  background.classList.remove("paused");
  lastObstacleTime = performance.now();
  requestAnimationFrame(updateGame);
}

// -------- Voltar para Tela Inicial --------
function backToMenu() {
  gameOverEl.style.display = "none";
  startScreen.style.display = "flex";
  isGameStarted = false;
  isGameOver = false;
  background.classList.add("paused");
}

// -------- Controles --------
document.addEventListener("keydown", e => {
  if (e.code === "Space") jump();
});

document.addEventListener("click", jump);

// -------- Botões --------
startBtn.addEventListener("click", startGame);
yesBtn.addEventListener("click", restartGame);
noBtn.addEventListener("click", backToMenu);

// Botões da tela Sobre
aboutBtn.addEventListener("click", () => {
  aboutScreen.style.display = "flex";
});

closeAbout.addEventListener("click", () => {
  aboutScreen.style.display = "none";
});

// Pausa o fundo até começar
background.classList.add("paused");
