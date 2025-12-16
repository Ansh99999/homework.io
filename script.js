const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScore = document.getElementById('finalScore');
const restartButton = document.getElementById('restartButton');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;

const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  width: 50,
  height: 50,
  color: 'blue',
  speed: 5,
  dx: 0,
  dy: 0
};

function drawPlayer() {
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);
}

const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
};

function updatePlayer() {
    let moveX = 0;
    let moveY = 0;
    if (keys.a) moveX -= 1;
    if (keys.d) moveX += 1;
    if (keys.w) moveY -= 1;
    if (keys.s) moveY += 1;

    const magnitude = Math.sqrt(moveX * moveX + moveY * moveY);
    if (magnitude > 0) {
        player.dx = (moveX / magnitude) * player.speed;
        player.dy = (moveY / magnitude) * player.speed;
    } else {
        player.dx = 0;
        player.dy = 0;
    }

    player.x += player.dx;
    player.y += player.dy;

    // Wall collision
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
    if (player.y < 0) {
        player.y = 0;
    }
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

function keyDown(e) {
    if (e.key === 'w' || e.key === 'ArrowUp') keys.w = true;
    if (e.key === 'a' || e.key === 'ArrowLeft') keys.a = true;
    if (e.key === 's' || e.key === 'ArrowDown') keys.s = true;
    if (e.key === 'd' || e.key === 'ArrowRight') keys.d = true;
}

function keyUp(e) {
    if (e.key === 'w' || e.key === 'ArrowUp') keys.w = false;
    if (e.key === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if (e.key === 's' || e.key === 'ArrowDown') keys.s = false;
    if (e.key === 'd' || e.key === 'ArrowRight') keys.d = false;
}

const projectiles = [];

function shoot(e) {
  const projectile = {
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
    radius: 5,
    color: 'red',
    speed: 10,
    dx: 0,
    dy: 0
  };

  const angle = Math.atan2(e.clientY - player.y, e.clientX - player.x);
  projectile.dx = Math.cos(angle) * projectile.speed;
  projectile.dy = Math.sin(angle) * projectile.speed;

  projectiles.push(projectile);
}

function drawProjectiles() {
    projectiles.forEach(projectile => {
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, projectile.radius, 0, Math.PI * 2);
        ctx.fillStyle = projectile.color;
        ctx.fill();
    });
}

function updateProjectiles() {
    projectiles.forEach((projectile, index) => {
        projectile.x += projectile.dx;
        projectile.y += projectile.dy;

        if (
            projectile.x + projectile.radius < 0 ||
            projectile.x - projectile.radius > canvas.width ||
            projectile.y + projectile.radius < 0 ||
            projectile.y - projectile.radius > canvas.height
        ) {
            projectiles.splice(index, 1);
        }
    });
}


const enemies = [];

function spawnEnemies() {
    setInterval(() => {
        const radius = Math.random() * 20 + 10;
        let x;
        let y;

        if (Math.random() < 0.5) {
            x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius;
            y = Math.random() * canvas.height;
        } else {
            x = Math.random() * canvas.width;
            y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius;
        }

        const color = `hsl(${Math.random() * 360}, 50%, 50%)`;
        const angle = Math.atan2(player.y - y, player.x - x);
        const speed = 2;
        const dx = Math.cos(angle) * speed;
        const dy = Math.sin(angle) * speed;

        enemies.push({ x, y, radius, color, dx, dy });
    }, 1000);
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
        ctx.fillStyle = enemy.color;
        ctx.fill();
    });
}

function updateEnemies() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        enemy.x += enemy.dx;
        enemy.y += enemy.dy;

        // Projectile collision
        for (let j = projectiles.length - 1; j >= 0; j--) {
            const projectile = projectiles[j];
            const dist = Math.hypot(projectile.x - enemy.x, projectile.y - enemy.y);

            if (dist - enemy.radius - projectile.radius < 1) {
                score += 100;
                enemies.splice(i, 1);
                projectiles.splice(j, 1);
                break;
            }
        }

        // Player collision
        const distX = Math.abs(enemy.x - player.x - player.width / 2);
        const distY = Math.abs(enemy.y - player.y - player.height / 2);

        if (distX > (player.width / 2 + enemy.radius)) { continue; }
        if (distY > (player.height / 2 + enemy.radius)) { continue; }

        if (distX <= (player.width / 2)) {
            cancelAnimationFrame(animationId);
            gameOverScreen.style.display = 'block';
            finalScore.innerText = score;
            return;
        }
        if (distY <= (player.height / 2)) {
            cancelAnimationFrame(animationId);
            gameOverScreen.style.display = 'block';
            finalScore.innerText = score;
            return;
        }

        const dx = distX - player.width / 2;
        const dy = distY - player.height / 2;
        if (dx * dx + dy * dy <= (enemy.radius * enemy.radius)) {
            cancelAnimationFrame(animationId);
            gameOverScreen.style.display = 'block';
            finalScore.innerText = score;
        }
    }
}

let animationId;
function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);

    drawPlayer();
    updatePlayer();

    drawProjectiles();
    updateProjectiles();

    drawEnemies();
    updateEnemies();

    animationId = requestAnimationFrame(update);
}

restartButton.addEventListener('click', () => {
    location.reload();
});

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);
document.addEventListener('click', shoot);

update();
spawnEnemies();
