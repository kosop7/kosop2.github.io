/* ================================
   CELINE & JULIE — SINGLE FILE GAME
   Mobile Portrait 9:16
   Canvas only, no images
================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* =====================
   GLOBAL GAME STATE
===================== */

const gameState = {
  scene: 0,
  dialogueIndex: 0,
  mode: "dialogue", // dialogue, pickup, chase, puzzle, tarot, explore, loop, performance, candy, escape, boat, ending
  inventory: [],
  draggingItem: null,
  touchX: 0,
  touchY: 0,
};

/* =====================
   INPUT SYSTEM
===================== */

let isTouching = false;

canvas.addEventListener("touchstart", e => {
  const t = e.touches[0];
  gameState.touchX = t.clientX;
  gameState.touchY = t.clientY;
  isTouching = true;
  handleTap();
});

canvas.addEventListener("touchmove", e => {
  if (!isTouching) return;
  const t = e.touches[0];
  gameState.touchX = t.clientX;
  gameState.touchY = t.clientY;
});

canvas.addEventListener("touchend", () => {
  isTouching = false;
  gameState.draggingItem = null;
});

canvas.addEventListener("mousedown", e => {
  gameState.touchX = e.clientX;
  gameState.touchY = e.clientY;
  isTouching = true;
  handleTap();
});
canvas.addEventListener("mousemove", e => {
  if (!isTouching) return;
  gameState.touchX = e.clientX;
  gameState.touchY = e.clientY;
});
canvas.addEventListener("mouseup", () => {
  isTouching = false;
  gameState.draggingItem = null;
});

/* =====================
   SCENE DATA
===================== */

const scenes = [
  {
    name: "몽마르뜨 공원",
    dialogues: [
      "줄리: (벤치에 앉아 \"실용 마술 교범\" 읽음)",
      "셀린느: (지나가며 물건을 떨어뜨림 - 스카프, 열쇠, 마술봉)",
      "줄리: \"잠깐, 이거 좀 적어줘요...\""
    ]
  },
  { name: "줄리의 아파트", dialogues: [
    "줄리: \"나 쫓아다니는 자인줄 알았어\"",
    "셀린느: \"어디 쉴 데가 있어야겠네\"",
    "(타로카드 읽기 장면)"
  ]},
  { name: "저택 앞", dialogues: [
    "셀린느: \"그 집 주소가 어떻게 된다구?\"",
    "줄리: \"뽐므의 나딜가 7a\"",
    "(문고리 터치 시 안으로 들어감)"
  ]},
];

/* =====================
   PICKUP MINI GAME DATA
===================== */

const pickupItems = [
  { name: "스카프", x: 120, y: 420, r: 35, picked: false },
  { name: "열쇠", x: 260, y: 500, r: 28, picked: false },
  { name: "마술봉", x: 180, y: 620, r: 30, picked: false },
];

const bagArea = { x: 0, y: 0, w: 0, h: 0 };

/* =====================
   CORE FLOW
===================== */

function handleTap() {
  if (gameState.mode === "dialogue") {
    nextDialogue();
  }
}

function nextDialogue() {
  const scene = scenes[gameState.scene];
  if (gameState.dialogueIndex < scene.dialogues.length - 1) {
    gameState.dialogueIndex++;
  } else {
    gameState.dialogueIndex = 0;
    advanceScene();
  }
}

function advanceScene() {
  if (gameState.scene === 0) {
    startPickupGame();
  } else {
    gameState.scene++;
    gameState.mode = "dialogue";
  }
}

function startPickupGame() {
  gameState.mode = "pickup";
  pickupItems.forEach(i => i.picked = false);
  gameState.draggingItem = null;
}

/* =====================
   UPDATE LOGIC
===================== */

function update() {
  if (gameState.mode === "pickup") {
    updatePickup();
  }
}

function updatePickup() {
  const x = gameState.touchX;
  const y = gameState.touchY;

  if (isTouching && !gameState.draggingItem) {
    for (const item of pickupItems) {
      if (!item.picked && distance(x, y, item.x, item.y) < item.r) {
        gameState.draggingItem = item;
        break;
      }
    }
  }

  if (gameState.draggingItem) {
    gameState.draggingItem.x = x;
    gameState.draggingItem.y = y;

    if (
      x > bagArea.x &&
      x < bagArea.x + bagArea.w &&
      y > bagArea.y &&
      y < bagArea.y + bagArea.h
    ) {
      gameState.draggingItem.picked = true;
      gameState.inventory.push(gameState.draggingItem.name);
      gameState.draggingItem = null;

      if (pickupItems.every(i => i.picked)) {
        gameState.scene = 1;
        gameState.mode = "dialogue";
      }
    }
  }
}

/* =====================
   DRAWING
===================== */

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState.mode === "dialogue") drawDialogue();
  if (gameState.mode === "pickup") drawPickup();
}

/* ---------- BACKGROUND ---------- */

function drawParkBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#8B9BA5");
  g.addColorStop(1, "#B5C5D3");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // trees
  for (let i = 0; i < 5; i++) {
    const x = 80 + i * 120;
    ctx.fillStyle = "#444";
    ctx.fillRect(x, canvas.height * 0.45, 14, 120);
    ctx.beginPath();
    ctx.arc(x + 7, canvas.height * 0.43, 45, 0, Math.PI * 2);
    ctx.fillStyle = "#666";
    ctx.fill();
  }

  // bench
  ctx.fillStyle = "#333";
  ctx.fillRect(canvas.width * 0.3, canvas.height * 0.62, canvas.width * 0.4, 24);
  ctx.fillRect(canvas.width * 0.32, canvas.height * 0.66, canvas.width * 0.36, 12);
}

/* ---------- CHARACTERS ---------- */

function drawJulie(x, y) {
  ctx.save();
  ctx.translate(x, y);

  // coat
  ctx.fillStyle = "#bbb";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(30, 80);
  ctx.lineTo(-30, 80);
  ctx.closePath();
  ctx.fill();

  // scarf
  ctx.fillStyle = "#999";
  ctx.fillRect(-10, 10, 20, 8);

  // head
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(0, -18, 16, 0, Math.PI * 2);
  ctx.fill();

  // hair (short perm)
  ctx.fillStyle = "#ff8c42";
  for (let i = -12; i <= 12; i += 6) {
    ctx.beginPath();
    ctx.arc(i, -26, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // glasses
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, -18, 5, 0, Math.PI * 2);
  ctx.arc(6, -18, 5, 0, Math.PI * 2);
  ctx.moveTo(-1, -18);
  ctx.lineTo(1, -18);
  ctx.stroke();

  // eyes
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(-6, -18, 2, 0, Math.PI * 2);
  ctx.arc(6, -18, 2, 0, Math.PI * 2);
  ctx.fill();

  // book
  ctx.fillStyle = "#222";
  ctx.fillRect(-24, 30, 16, 20);

  ctx.restore();
}

function drawCeline(x, y) {
  ctx.save();
  ctx.translate(x, y);

  // coat
  ctx.fillStyle = "#b22222";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(30, 90);
  ctx.lineTo(-30, 90);
  ctx.closePath();
  ctx.fill();

  // legs
  ctx.fillStyle = "#111";
  ctx.fillRect(-14, 90, 10, 36);
  ctx.fillRect(4, 90, 10, 36);

  // head
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(0, -20, 16, 0, Math.PI * 2);
  ctx.fill();

  // hair (long black)
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(0, -22, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-18, -22, 36, 26);

  // eyes
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(-5, -20, 2, 0, Math.PI * 2);
  ctx.arc(5, -20, 2, 0, Math.PI * 2);
  ctx.fill();

  // smile
  ctx.strokeStyle = "#111";
  ctx.beginPath();
  ctx.arc(0, -16, 6, 0, Math.PI);
  ctx.stroke();

  ctx.restore();
}

/* ---------- PICKUP DRAW ---------- */

function drawPickup() {
  drawParkBackground();
  drawJulie(canvas.width * 0.4, canvas.height * 0.55);
  drawCeline(canvas.width * 0.65, canvas.height * 0.5);

  // bag area
  bagArea.x = canvas.width * 0.35;
  bagArea.y = canvas.height * 0.78;
  bagArea.w = canvas.width * 0.3;
  bagArea.h = 70;

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(bagArea.x, bagArea.y, bagArea.w, bagArea.h);
  ctx.fillStyle = "#000";
  ctx.font = "16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("가방에 드래그", bagArea.x + bagArea.w / 2, bagArea.y + 42);

  // items
  for (const item of pickupItems) {
    if (item.picked) continue;
    ctx.beginPath();
    ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.stroke();
    ctx.fillStyle = "#000";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.name, item.x, item.y + 4);
  }
}

/* ---------- DIALOGUE DRAW ---------- */

function drawDialogue() {
  if (gameState.scene === 0) {
    drawParkBackground();
    drawJulie(canvas.width * 0.35, canvas.height * 0.55);
    drawCeline(canvas.width * 0.6, canvas.height * 0.52);
  }

  // dialogue box
  const h = 120;
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(0, canvas.height - h, canvas.width, h);
  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "left";
  wrapText(
    scenes[gameState.scene].dialogues[gameState.dialogueIndex],
    20,
    canvas.height - h + 36,
    canvas.width - 40,
    26
  );

  ctx.font = "12px sans-serif";
  ctx.fillText("탭해서 계속", canvas.width - 90, canvas.height - 16);
}

/* =====================
   UTIL
===================== */

function distance(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

/* =====================
   MAIN LOOP
===================== */

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();