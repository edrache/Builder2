const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let score = 0;
let highScore = 0;
let bricklayer;
let wall;
let speed;
let gameOver;
let currentPlatformY;

function init() {
  // Initialize game state
  score = 0;
  speed = 2;
  gameOver = false;
  highScore = localStorage.getItem('highScore') || 0;
  currentPlatformY = canvas.height - 50;

  // Set canvas dimensions
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Create game objects
  bricklayer = {
    x: canvas.width / 2,
    y: canvas.height - 100, // Start player above the platform
    width: 50,
    height: 50,
    dx: speed,
    dy: 0,
    grounded: false,
    emoji: '\u{1F3C3}', // Runner emoji
    lastBrickX: canvas.width / 2
  };

  wall = [];
  const platformWidth = 5;
  const startX = canvas.width / 2 - (platformWidth * 50) / 2;
  for (let i = 0; i < platformWidth; i++) {
    wall.push({
      x: startX + i * 50,
      y: canvas.height - 50,
      width: 50,
      height: 50,
      emoji: '\u{1F9F1}' // Brick emoji
    });
  }

  // Start the game loop
  gameLoop();
}

function gameLoop() {
  if (gameOver) {
    return;
  }

  // Update game state
  update();

  // Render the game
  render();

  // Request the next frame
  requestAnimationFrame(gameLoop);
}

function update() {
// Apply gravity
  bricklayer.dy += 0.5;
  bricklayer.y += bricklayer.dy;

  // Move the bricklayer
  bricklayer.x += bricklayer.dx;

  // Lay bricks
  if (bricklayer.grounded) {
    if (Math.abs(bricklayer.x - bricklayer.lastBrickX) > 40) {
      const newBrick = {
        x: bricklayer.x,
        y: currentPlatformY,
        width: 50,
        height: 50,
        emoji: '\u{1F9F1}' // Brick emoji
      };
      wall.push(newBrick);
      bricklayer.lastBrickX = bricklayer.x;
      score++;
    }
  }


  // Wall collision detection
  bricklayer.grounded = false;
  for (const brick of wall) {
    if (
      bricklayer.x < brick.x + brick.width &&
      bricklayer.x + bricklayer.width > brick.x &&
      bricklayer.y < brick.y + brick.height &&
      bricklayer.y + bricklayer.height > brick.y
    ) {
      if (bricklayer.dy > 0 && bricklayer.y + bricklayer.height - bricklayer.dy <= brick.y) {
        bricklayer.y = brick.y - bricklayer.height;
        bricklayer.dy = 0;
        bricklayer.grounded = true;
      }
    }
  }

  // Check for falling off the wall
  if (bricklayer.y > canvas.height || bricklayer.x + bricklayer.width < 0 || bricklayer.x > canvas.width) {
    gameOver = true;
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('highScore', highScore);
    }
  }
}

function render() {
  // Clear the canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw the bricklayer
  ctx.font = '50px sans-serif';
  ctx.fillText(bricklayer.emoji, bricklayer.x, bricklayer.y);

  // Draw the wall
  for (const brick of wall) {
    ctx.fillText(brick.emoji, brick.x, brick.y);
  }

  // Draw the score
  ctx.fillStyle = 'black';
  ctx.font = '24px sans-serif';
  ctx.fillText('Score: ' + score, 10, 30);
  ctx.fillText('High Score: ' + highScore, 10, 60);

  if (gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 50);
    ctx.font = '24px sans-serif';
    ctx.fillText('Tap to Restart', canvas.width / 2, canvas.height / 2);
    ctx.textAlign = 'left';
  }
}

function jump() {
  if (bricklayer.grounded) {
    bricklayer.dy = -15;
    bricklayer.dx = -bricklayer.dx;
    bricklayer.grounded = false;

    currentPlatformY = bricklayer.y - 50;

    // Create a new platform
    const platformWidth = 5;
    const startX = bricklayer.x - (platformWidth * 50) / 2;
    for (let i = 0; i < platformWidth; i++) {
      wall.push({
        x: startX + i * 50,
        y: currentPlatformY,
        width: 50,
        height: 50,
        emoji: '\u{1F9F1}' // Brick emoji
      });
    }

    // Increase speed
    speed += 0.1;
    bricklayer.dx = bricklayer.dx > 0 ? speed : -speed;
  }
}

// Event Listeners
document.addEventListener('touchstart', () => {
  if (gameOver) {
    init();
  } else {
    jump();
  }
});

// Start the game
init();
