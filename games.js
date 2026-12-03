
"use strict";

/* ==========================================
   ARCADE X — GAME ENGINE
   GAME PACK 01
========================================== */

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const $ = id => document.getElementById(id);

const WIDTH = 900;
const HEIGHT = 560;

let currentGame = "neon";
let running = false;
let gameOver = false;
let score = 0;
let bestScores = {};

try {
    bestScores = JSON.parse(
        localStorage.getItem("arcadex_best_scores") || "{}"
    );
} catch {
    bestScores = {};
}

let player = {};
let objects = [];
let particles = [];
let platforms = [];
let grid = [];
let keys = {};
let elapsed = 0;
let lastTime = 0;
let animationFrame = 0;
let spawnTimer = 0;
let camera = 0;

const gameSettings = {
    neon: {
        title: "NEON RUSH",
        icon: "⚡",
        description: "Dodge the neon obstacles and survive for as long as possible.",
        instructions: "Use LEFT and RIGHT or A and D to dodge the falling obstacles.",
        action: "SPACE TO START"
    },
    space: {
        title: "SPACE EXPLORER",
        icon: "🚀",
        description: "Pilot your spaceship, collect stars, and avoid asteroids.",
        instructions: "Use LEFT and RIGHT or A and D to steer your spaceship.",
        action: "SPACE TO START"
    },
    brain: {
        title: "BRAIN BLOCKS",
        icon: "🧩",
        description: "Connect matching blocks. Clear groups to earn points.",
        instructions: "Click groups of two or more connected blocks of the same color.",
        action: "CLICK TO PLAY"
    },
    sky: {
        title: "SKY JUMPER",
        icon: "☁️",
        description: "Jump between floating platforms and climb as high as possible.",
        instructions: "Use LEFT and RIGHT or A and D to move. Your character jumps automatically.",
        action: "SPACE TO START"
    },
    drift: {
        title: "DRIFT LEGENDS",
        icon: "🏎️",
        description: "Race down the highway, avoid traffic, and beat your high score.",
        instructions: "Use LEFT and RIGHT or A and D to change lanes.",
        action: "SPACE TO START"
    }
};

/* ==========================================
   STORAGE AND UI
========================================== */

function saveBest() {
    try {
        localStorage.setItem(
            "arcadex_best_scores",
            JSON.stringify(bestScores)
        );
    } catch (error) {
        console.warn("Score could not be saved.", error);
    }
}

function updateUI() {
    $("game-title").textContent = gameSettings[currentGame].title;
    $("score").textContent = Math.floor(score).toLocaleString();
    $("best-score").textContent =
        (bestScores[currentGame] || 0).toLocaleString();

    $("instructions").textContent =
        gameSettings[currentGame].instructions;
}

function setStatus(message) {
    $("game-status").textContent = message;
}

function showOverlay(title, description, buttonText, icon) {
    $("overlay-title").textContent = title;
    $("overlay-description").textContent = description;
    $("start-button").textContent = buttonText;
    $("overlay-icon").textContent = icon;

    $("game-overlay").classList.remove("hidden");
}

function hideOverlay() {
    $("game-overlay").classList.add("hidden");
}

function addScore(amount) {
    score += amount;
    $("score").textContent = Math.floor(score).toLocaleString();
}

function finishGame() {
    if (!running) return;

    running = false;
    gameOver = true;

    const finalScore = Math.floor(score);
    const previousBest = bestScores[currentGame] || 0;

    if (finalScore > previousBest) {
        bestScores[currentGame] = finalScore;
        saveBest();
    }

    updateUI();
    setStatus("GAME OVER");

    showOverlay(
        "GAME OVER",
        `Your score: ${finalScore.toLocaleString()} · Best: ${Math.max(finalScore, previousBest).toLocaleString()}`,
        "PLAY AGAIN ↻",
        "🏆"
    );
}

/* ==========================================
   GAME INITIALIZATION
========================================== */

function selectGame(game) {
    if (!gameSettings[game]) return;

    running = false;
    gameOver = false;
    currentGame = game;

    document.querySelectorAll(".game-choice").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.game === game
        );
    });

    resetGame();
}

function resetGame() {
    cancelAnimationFrame(animationFrame);

    running = false;
    gameOver = false;

    score = 0;
    elapsed = 0;
    spawnTimer = 0;
    camera = 0;

    objects = [];
    particles = [];
    platforms = [];
    grid = [];
    keys = {};

    player = {};

    updateUI();
    setStatus("READY");

    drawGame();

    showOverlay(
        "READY TO PLAY?",
        gameSettings[currentGame].description,
        "START GAME →",
        gameSettings[currentGame].icon
    );
}

function startGame() {
    if (running) return;

    if (currentGame === "neon") initNeon();
    if (currentGame === "space") initSpace();
    if (currentGame === "brain") initBrain();
    if (currentGame === "sky") initSky();
    if (currentGame === "drift") initDrift();

    score = 0;
    elapsed = 0;
    spawnTimer = 0;

    running = true;
    gameOver = false;

    lastTime = performance.now();

    hideOverlay();
    setStatus("PLAYING");

    updateUI();

    cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(loop);
}

/* ==========================================
   NEON RUSH
========================================== */

function initNeon() {
    player = {
        x: 450,
        y: 465,
        width: 43,
        height: 43,
        speed: 470
    };

    objects = [];
}

function updateNeon(dt) {
    if (keys.ArrowLeft || keys.a) player.x -= player.speed * dt;
    if (keys.ArrowRight || keys.d) player.x += player.speed * dt;

    player.x = Math.max(25, Math.min(875, player.x));

    spawnTimer -= dt;

    if (spawnTimer <= 0) {
        objects.push({
            x: 35 + Math.random() * 800,
            y: -50,
            size: 25 + Math.random() * 30,
            speed: 220 + Math.random() * 120
        });

        spawnTimer = Math.max(0.27, 0.8 - elapsed * 0.008);
    }

    objects.forEach(object => {
        object.y += object.speed * dt;

        if (!object.hit && Math.abs(object.x - player.x) < 38 &&
            Math.abs(object.y - player.y) < 38) {
            object.hit = true;
            finishGame();
        }
    });

    objects = objects.filter(object => object.y < 620);

    addScore(dt * 10);
}

function drawNeon() {
    drawBackground("#090719", "#17103c");

    // Neon road
    ctx.fillStyle = "rgba(34,211,238,.035)";
    ctx.fillRect(115, 0, 670, HEIGHT);

    ctx.strokeStyle = "rgba(34,211,238,.22)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(115, 0);
    ctx.lineTo(115, HEIGHT);
    ctx.moveTo(785, 0);
    ctx.lineTo(785, HEIGHT);
    ctx.stroke();

    // Road markings
    ctx.setLineDash([22, 25]);
    ctx.strokeStyle = "rgba(139,92,246,.5)";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(450, 0);
    ctx.lineTo(450, HEIGHT);
    ctx.stroke();

    ctx.setLineDash([]);

    objects.forEach(object => {
        glowRect(
            object.x,
            object.y,
            object.size,
            object.size,
            "#fb3eae"
        );
    });

    drawPlayer(player.x, player.y, "#22d3ee");
}

/* ==========================================
   SPACE EXPLORER
========================================== */

function initSpace() {
    player = {
        x: 450,
        y: 475,
        speed: 440
    };

    objects = [];

    for (let i = 0; i < 65; i++) {
        objects.push({
            type: "background",
            x: Math.random() * WIDTH,
            y: Math.random() * HEIGHT,
            size: Math.random() * 2 + 1,
            speed: 20 + Math.random() * 55
        });
    }
}

function updateSpace(dt) {
    if (keys.ArrowLeft || keys.a) player.x -= player.speed * dt;
    if (keys.ArrowRight || keys.d) player.x += player.speed * dt;

    player.x = Math.max(30, Math.min(870, player.x));

    objects.forEach(object => {
        if (object.type === "background") {
            object.y += object.speed * dt;

            if (object.y > HEIGHT) {
                object.y = -5;
                object.x = Math.random() * WIDTH;
            }
        } else {
            object.y += object.speed * dt;

            if (!object.hit && Math.abs(object.x - player.x) < 30 &&
                Math.abs(object.y - player.y) < 30) {
                object.hit = true;

                if (object.type === "star") {
                    addScore(100);
                    createParticles(object.x, object.y, "#facc15");
                } else {
                    finishGame();
                }
            }
        }
    });

    objects = objects.filter(object =>
        object.type === "background" || object.y < 620
    );

    spawnTimer -= dt;

    if (spawnTimer <= 0) {
        const star = Math.random() > 0.4;

        objects.push({
            type: star ? "star" : "asteroid",
            x: 40 + Math.random() * 820,
            y: -40,
            speed: 180 + Math.random() * 110,
            hit: false
        });

        spawnTimer = 0.65;
    }

    addScore(dt * 5);
}

function drawSpace() {
    drawBackground("#05091d", "#111c48");

    objects.filter(object => object.type === "background")
        .forEach(star => {
            ctx.fillStyle = "rgba(255,255,255,.7)";
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });

    objects.filter(object => object.type !== "background")
        .forEach(object => {
            if (object.type === "star") {
                ctx.font = "30px Arial";
                ctx.textAlign = "center";
                ctx.fillStyle = "#facc15";
                ctx.shadowBlur = 18;
                ctx.shadowColor = "#facc15";
                ctx.fillText("★", object.x, object.y);
                ctx.shadowBlur = 0;
            } else {
                ctx.font = "34px Arial";
                ctx.textAlign = "center";
                ctx.fillText("☄", object.x, object.y);
            }
        });

    drawShip(player.x, player.y);
}

/* ==========================================
   BRAIN BLOCKS
========================================== */

const blockColors = [
    "#8b5cf6",
    "#22d3ee",
    "#f472b6",
    "#facc15",
    "#4ade80"
];

const BLOCK_SIZE = 49;
const BLOCK_GAP = 5;
const GRID_COLS = 10;
const GRID_ROWS = 8;

function initBrain() {
    grid = [];

    for (let row = 0; row < GRID_ROWS; row++) {
        grid[row] = [];

        for (let col = 0; col < GRID_COLS; col++) {
            grid[row][col] = Math.floor(
                Math.random() * blockColors.length
            );
        }
    }
}

function drawBrain() {
    drawBackground("#100b24", "#211344");

    const totalWidth =
        GRID_COLS * (BLOCK_SIZE + BLOCK_GAP);

    const startX = (WIDTH - totalWidth) / 2;
    const startY = 55;

    for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
            const value = grid[row]?.[col];

            if (value === null || value === undefined) continue;

            const x = startX + col * (BLOCK_SIZE + BLOCK_GAP);
            const y = startY + row * (BLOCK_SIZE + BLOCK_GAP);

            glowRect(
                x,
                y,
                BLOCK_SIZE,
                BLOCK_SIZE,
                blockColors[value],
                9
            );
        }
    }

    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.font = "14px Inter";
    ctx.textAlign = "center";
    ctx.fillText("CLICK CONNECTED MATCHING BLOCKS", 450, 535);
}

function getBlockPosition(event) {
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * WIDTH / rect.width;
    const y = (event.clientY - rect.top) * HEIGHT / rect.height;

    const totalWidth = GRID_COLS * (BLOCK_SIZE + BLOCK_GAP);
    const startX = (WIDTH - totalWidth) / 2;
    const startY = 55;

    const col = Math.floor(
        (x - startX) / (BLOCK_SIZE + BLOCK_GAP)
    );

    const row = Math.floor(
        (y - startY) / (BLOCK_SIZE + BLOCK_GAP)
    );

    return { row, col };
}

function findGroup(row, col) {
    const color = grid[row]?.[col];

    if (color === null || color === undefined) return [];

    const visited = new Set();
    const group = [];
    const stack = [[row, col]];

    while (stack.length) {
        const [r, c] = stack.pop();
        const key = `${r},${c}`;

        if (visited.has(key)) continue;
        visited.add(key);

        if (grid[r]?.[c] !== color) continue;

        group.push([r, c]);

        stack.push(
            [r - 1, c],
            [r + 1, c],
            [r, c - 1],
            [r, c + 1]
        );
    }

    return group;
}

function clickBrain(event) {
    if (!running || currentGame !== "brain") return;

    const { row, col } = getBlockPosition(event);

    if (
        row < 0 || row >= GRID_ROWS ||
        col < 0 || col >= GRID_COLS
    ) return;

    const group = findGroup(row, col);

    if (group.length < 2) return;

    group.forEach(([r, c]) => {
        grid[r][c] = null;
    });

    addScore(group.length * group.length * 10);

    // Drop blocks down
    for (let c = 0; c < GRID_COLS; c++) {
        const remaining = [];

        for (let r = GRID_ROWS - 1; r >= 0; r--) {
            if (grid[r][c] !== null) {
                remaining.push(grid[r][c]);
            }
        }

        for (let r = GRID_ROWS - 1; r >= 0; r--) {
            grid[r][c] = remaining[GRID_ROWS - 1 - r] ?? null;
        }
    }

    // Shift columns to the left
    let writeCol = 0;

    for (let c = 0; c < GRID_COLS; c++) {
        const hasBlocks = grid.some(row => row[c] !== null);

        if (!hasBlocks) continue;

        if (writeCol !== c) {
            for (let r = 0; r < GRID_ROWS; r++) {
                grid[r][writeCol] = grid[r][c];
                grid[r][c] = null;
            }
        }

        writeCol++;
    }

    // Refill empty columns
    for (let c = writeCol; c < GRID_COLS; c++) {
        for (let r = 0; r < GRID_ROWS; r++) {
            grid[r][c] = Math.floor(
                Math.random() * blockColors.length
            );
        }
    }

    drawGame();

    if (!grid.some((line, r) =>
        line.some((color, c) => findGroup(r, c).length >= 2)
    )) {
        finishGame();
    }
}

/* ==========================================
   SKY JUMPER
========================================== */

function initSky() {
    player = {
        x: 450,
        y: 420,
        vx: 0,
        vy: -650,
        size: 27
    };

    platforms = [];

    platforms.push({
        x: 340,
        y: 490,
        width: 220
    });

    for (let i = 1; i < 12; i++) {
        platforms.push({
            x: Math.random() * 730,
            y: 490 - i * 85,
            width: 95 + Math.random() * 35
        });
    }

    camera = 0;
}

function updateSky(dt) {
    const speed = 320;

    player.vx = 0;

    if (keys.ArrowLeft || keys.a) player.vx = -speed;
    if (keys.ArrowRight || keys.d) player.vx = speed;

    player.x += player.vx * dt;
    player.x = (player.x + WIDTH) % WIDTH;

    const previousY = player.y;

    player.vy += 1150 * dt;
    player.y += player.vy * dt;

    // Land on platforms while falling
    if (player.vy > 0) {
        platforms.forEach(platform => {
            if (
                previousY + player.size <= platform.y &&
                player.y + player.size >= platform.y &&
                player.x + player.size / 2 > platform.x &&
                player.x - player.size / 2 < platform.x + platform.width
            ) {
                player.y = platform.y - player.size;
                player.vy = -630;
            }
        });
    }

    // Scroll as the player climbs
    if (player.y < 225) {
        const shift = 225 - player.y;

        player.y = 225;
        camera += shift;

        platforms.forEach(platform => {
            platform.y += shift;
        });

        addScore(shift * 0.5);
    }

    platforms = platforms.filter(platform => platform.y < 620);

    while (platforms.length < 12) {
        const highest = Math.min(
            ...platforms.map(platform => platform.y),
            0
        );

        platforms.push({
            x: Math.random() * 760,
            y: highest - 80 - Math.random() * 20,
            width: 90 + Math.random() * 40
        });
    }

    if (player.y > HEIGHT + 60) {
        finishGame();
    }
}

function drawSky() {
    drawBackground("#101333", "#352065");

    // Stars
    for (let i = 0; i < 45; i++) {
        const x = (i * 137) % WIDTH;
        const y = (i * 83 + camera * 0.4) % HEIGHT;

        ctx.fillStyle = "rgba(255,255,255,.6)";
        ctx.fillRect(x, y, 3, 3);
    }

    // Platforms
    platforms.forEach(platform => {
        glowRect(
            platform.x,
            platform.y,
            platform.width,
            13,
            "#4ade80",
            8
        );
    });

    // Player
    ctx.font = "36px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🧑‍🚀", player.x, player.y + 8);
}

/* ==========================================
   DRIFT LEGENDS
========================================== */

function initDrift() {
    player = {
        x: 450,
        y: 445,
        lane: 1,
        speed: 0
    };

    objects = [];
}

function updateDrift(dt) {
    if (keys.ArrowLeft || keys.a) {
        player.lane = Math.max(0, player.lane - 1);
        keys.ArrowLeft = false;
        keys.a = false;
    }

    if (keys.ArrowRight || keys.d) {
        player.lane = Math.min(2, player.lane + 1);
        keys.ArrowRight = false;
        keys.d = false;
    }

    const targetX = 300 + player.lane * 150;

    player.x += (targetX - player.x) * Math.min(1, dt * 12);

    spawnTimer -= dt;

    if (spawnTimer <= 0) {
        objects.push({
            lane: Math.floor(Math.random() * 3),
            y: -80,
            speed: 260 + Math.random() * 100
        });

        spawnTimer = 0.85;
    }

    objects.forEach(object => {
        object.y += object.speed * dt;

        if (
            !object.hit &&
            object.lane === player.lane &&
            Math.abs(object.y - player.y) < 60
        ) {
            object.hit = true;
            finishGame();
        }
    });

    objects = objects.filter(object => object.y < 650);

    addScore(dt * 15);
}

function drawDrift() {
    drawBackground("#101020", "#22223d");

    // Track
    ctx.fillStyle = "#27283a";
    ctx.fillRect(205, 0, 490, HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,.65)";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 25]);

    ctx.beginPath();
    ctx.moveTo(365, 0);
    ctx.lineTo(365, HEIGHT);
    ctx.moveTo(530, 0);
    ctx.lineTo(530, HEIGHT);
    ctx.stroke();

    ctx.setLineDash([]);

    // Road borders
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(205, 0);
    ctx.lineTo(205, HEIGHT);
    ctx.moveTo(695, 0);
    ctx.lineTo(695, HEIGHT);
    ctx.stroke();

    objects.forEach(object => {
        drawCar(300 + object.lane * 150, object.y, "#f472b6");
    });

    drawCar(player.x, player.y, "#22d3ee");
}

/* ==========================================
   SHARED GRAPHICS
========================================== */

function drawBackground(top, bottom) {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,.025)";
    ctx.lineWidth = 1;

    for (let x = 0; x < WIDTH; x += 45) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
    }

    for (let y = 0; y < HEIGHT; y += 45) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
    }
}

function glowRect(x, y, width, height, color, radius = 8) {
    ctx.save();

    ctx.shadowBlur = 18;
    ctx.shadowColor = color;
    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
}

function drawPlayer(x, y, color) {
    ctx.save();

    ctx.shadowBlur = 25;
    ctx.shadowColor = color;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x + 24, y + 20);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 24, y + 20);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawShip(x, y) {
    ctx.save();

    ctx.shadowBlur = 25;
    ctx.shadowColor = "#22d3ee";

    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(x, y - 32);
    ctx.lineTo(x + 26, y + 23);
    ctx.lineTo(x, y + 12);
    ctx.lineTo(x - 26, y + 23);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(x, y - 5, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 18);
    ctx.lineTo(x, y + 37 + Math.random() * 7);
    ctx.lineTo(x + 9, y + 18);
    ctx.fill();

    ctx.restore();
}

function drawCar(x, y, color) {
    ctx.save();

    ctx.shadowBlur = 15;
    ctx.shadowColor = color;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - 27, y - 38, 54, 76, 10);
    ctx.fill();

    ctx.fillStyle = "#172036";
    ctx.beginPath();
    ctx.roundRect(x - 19, y - 25, 38, 23, 5);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(x - 20, y + 27, 10, 5);
    ctx.fillRect(x + 10, y + 27, 10, 5);

    ctx.restore();
}

function createParticles(x, y, color) {
    for (let i = 0; i < 12; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - .5) * 260,
            vy: (Math.random() - .5) * 260,
            life: .7,
            color
        });
    }
}

function updateParticles(dt) {
    particles.forEach(particle => {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.life -= dt;
    });

    particles = particles.filter(particle => particle.life > 0);
}

function drawParticles() {
    particles.forEach(particle => {
        ctx.globalAlpha = Math.max(0, particle.life);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

/* ==========================================
   DRAW GAME
========================================== */

function drawGame() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    if (currentGame === "neon") drawNeon();
    if (currentGame === "space") drawSpace();
    if (currentGame === "brain") drawBrain();
    if (currentGame === "sky") drawSky();
    if (currentGame === "drift") drawDrift();

    drawParticles();
}

/* ==========================================
   GAME LOOP
========================================== */

function loop(timestamp) {
    if (!running) return;

    let dt = (timestamp - lastTime) / 1000;
    dt = Math.min(dt, 0.04);

    lastTime = timestamp;
    elapsed += dt;

    if (currentGame === "neon") updateNeon(dt);
    if (currentGame === "space") updateSpace(dt);
    if (currentGame === "sky") updateSky(dt);
    if (currentGame === "drift") updateDrift(dt);

    updateParticles(dt);
    drawGame();
    updateUI();

    if (running) {
        animationFrame = requestAnimationFrame(loop);
    }
}

/* ==========================================
   CONTROLS
========================================== */

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        ["arrowleft", "arrowright", " ", "arrowup", "arrowdown"]
            .includes(key)
    ) {
        event.preventDefault();
    }

    if (key === " " || key === "enter") {
        if (!running) {
            startGame();
        }
    }

    if (
        currentGame === "brain" &&
        key === "escape" &&
        running
    ) {
        running = false;
        setStatus("PAUSED");
        showOverlay(
            "GAME PAUSED",
            "Your puzzle is waiting for you.",
            "RESUME GAME",
            "⏸️"
        );
    }

    if (key === "escape" && !running && !gameOver) {
        startGame();
    }

    keys[key === " " ? "space" : key] = true;
});

document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();
    keys[key === " " ? "space" : key] = false;
});

/* Brain Blocks canvas interaction */

canvas.addEventListener("pointerdown", event => {
    if (currentGame === "brain") {
        if (!running) {
            startGame();
            return;
        }

        clickBrain(event);
    }
});

/* Game selection */

document.querySelectorAll(".game-choice").forEach(button => {
    button.addEventListener("click", () => {
        selectGame(button.dataset.game);
    });
});

/* Buttons */

$("start-button").addEventListener("click", () => {
    if (currentGame === "brain" && running === false &&
        !gameOver && $("game-status").textContent === "PAUSED") {
        running = true;
        lastTime = performance.now();
        hideOverlay();
        setStatus("PLAYING");
        animationFrame = requestAnimationFrame(loop);
    } else {
        startGame();
    }
});

$("restart-button").addEventListener("click", () => {
    resetGame();
    startGame();
});

/* Touch controls */

function holdKey(key, button) {
    const down = event => {
        event.preventDefault();
        keys[key] = true;
    };

    const up = event => {
        event.preventDefault();
        keys[key] = false;
    };

    button.addEventListener("pointerdown", down);
    button.addEventListener("pointerup", up);
    button.addEventListener("pointerleave", up);
    button.addEventListener("pointercancel", up);
}

holdKey("ArrowLeft", $("left-button"));
holdKey("ArrowRight", $("right-button"));

$("action-button").addEventListener("click", () => {
    if (!running) startGame();
});

/* ==========================================
   INITIALIZATION
========================================== */

function init() {
    selectGame("neon");

    const params = new URLSearchParams(location.search);
    const requestedGame = params.get("game");

    if (gameSettings[requestedGame]) {
        selectGame(requestedGame);
    }

    console.log("ARCADE X GAME ENGINE ONLINE");
    console.log("Five games registered.");
}

init();
