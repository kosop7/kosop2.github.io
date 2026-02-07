/* =====================================================
   CELINE & JULIE — FULL STORY CANVAS GAME
   Single JS File
   Mobile Portrait 9:16
   Canvas only, no images
===================================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* =====================
   RESIZE
===================== */
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

/* =====================
   GAME STATE
===================== */
const gameState = {
  scene: 0,
  dialogueIndex: 0,
  mode: "dialogue", // dialogue, pickup, tarot, explore, loop, performance, candy, chaos, boat, ending
  inventory: [],
  memoryPieces: [],
  draggingItem: null,
  touchX: 0,
  touchY: 0,
  lastTapTime: 0,
  choiceButtons: [],
  subStage: 0,
  score: 0,

  // candy game
  candyOrder: [],
};

/* =====================
   INPUT SYSTEM (디바운스 처리)
===================== */
let isTouching = false;
const TAP_DELAY = 250;

function canTap() {
  const now = Date.now();
  if (now - gameState.lastTapTime < TAP_DELAY) return false;
  gameState.lastTapTime = now;
  return true;
}

canvas.addEventListener("touchstart", e => {
  const t = e.touches[0];
  gameState.touchX = t.clientX;
  gameState.touchY = t.clientY;
  isTouching = true;
  if (canTap()) handleTap();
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
  if (canTap()) handleTap();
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
   STORY DATA (원문 그대로)
===================== */

const scenes = [
  // 0
  {
    name: "몽마르뜨 공원",
    dialogues: [
      "줄리: (벤치에 앉아 \"실용 마술 교범\" 읽음)",
      "셀린느: (지나가며 물건을 떨어뜨림 - 스카프, 열쇠, 마술봉)",
      "줄리: \"잠깐, 이거 좀 적어줘요...\""
    ]
  },
  // 1
  {
    name: "줄리의 아파트",
    dialogues: [
      "줄리: \"나 쫓아다니는 자인줄 알았어\"",
      "셀린느: \"어디 쉴 데가 있어야겠네\"",
      "(타로카드 읽기 장면)"
    ]
  },
  // 2
  {
    name: "저택 앞",
    dialogues: [
      "셀린느: \"그 집 주소가 어떻게 된다구?\"",
      "줄리: \"뽐므의 나딜가 7a\"",
      "(문고리 터치 시 안으로 들어감)"
    ]
  },
  // 3
  {
    name: "저택 내부",
    dialogues: [
      "까미유: \"마들린, 베게 밑에 숨지 말라고 했잖아\"",
      "소피: \"이 일엔 참견 말아요, 올리비에\"",
      "올리비에: \"글쎄, 모르겠네요...\""
    ]
  },
  // 4
  {
    name: "카바레 클럽",
    dialogues: [
      "셀린느: (무대 위에서) \"나는 문학소녀에요...\"",
      "(뒤에서 줄리가 구경함)"
    ]
  },
  // 5
  {
    name: "줄리의 아파트 (밤)",
    dialogues: [
      "줄리: \"하나도 기억 안 나\"",
      "셀린느: \"좋아, 같이 가자구!\"",
      "(사탕 조합하기)"
    ]
  },
  // 6
  {
    name: "마들린 생일",
    dialogues: [
      "소피: \"생일 축하해, 마들린!\"",
      "까미유: (나딸리의 옷을 입고) \"이 옷이, 정말요?\""
    ]
  },
  // 7
  {
    name: "탈출",
    dialogues: [
      "줄리: \"다시 못 돌아오면 어쩐다지?\"",
      "셀린느: \"다행히 우리 수중엔... 공룡 눈알과 토끼풀이 있어\"",
      "(보트 타기)"
    ]
  },
  // 8
  {
    name: "공원 벤치",
    dialogues: [
      "(역전된 상황)",
      "셀린느: (벤치에 앉아 졸고 있음)",
      "줄리: (지나가며 책을 떨어뜨림 - \"이상한 나라의 앨리스\")"
    ]
  }
];

/* =====================================================
   MINI GAME DATA
===================================================== */

// --- Chapter 1: Pickup ---
const pickupItems = [
  { name: "스카프", x: 0, y: 0, r: 36, picked: false },
  { name: "열쇠", x: 0, y: 0, r: 28, picked: false },
  { name: "마술봉", x: 0, y: 0, r: 30, picked: false },
];
const bagArea = { x: 0, y: 0, w: 0, h: 0 };

// --- Chapter 2: Tarot ---
const tarotCards = [
  { name: "매달린 사람", flipped: false },
  { name: "전차", flipped: false },
  { name: "은둔자", flipped: false },
  { name: "태양", flipped: false },
  { name: "죽음", flipped: false },
];

// --- Chapter 3: Mansion Explore ---
const mansionRooms = [
  { name: "서재", visited: false },
  { name: "거실", visited: false },
  { name: "어린이 방", visited: false },
];

// --- Chapter 6: Candy (TOUCH ORDER VERSION) ---
const candies = [
  { size: 5, color: "pink", x: 90, y: 430, selected: false },
  { size: 4, color: "purple", x: 170, y: 430, selected: false },
  { size: 3, color: "lavender", x: 250, y: 430, selected: false },
  { size: 2, color: "red", x: 330, y: 430, selected: false },
  { size: 1, color: "darkred", x: 410, y: 430, selected: false },
];

/* =====================================================
   FLOW CONTROL
===================================================== */

function handleTap() {
  if (gameState.mode === "dialogue") nextDialogue();
  else if (gameState.mode === "tarot") tarotTap();
  else if (gameState.mode === "explore") exploreTap();
  else if (gameState.mode === "loop") loopTap();
  else if (gameState.mode === "performance") performanceTap();
  else if (gameState.mode === "candy") candyTap();
  else if (gameState.mode === "chaos") chaosTap();
  else if (gameState.mode === "boat") boatTap();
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
  switch (gameState.scene) {
    case 0:
      startPickupGame();
      break;
    case 1:
      startTarot();
      break;
    case 2:
      startExplore();
      break;
    case 3:
      startLoopPuzzle();
      break;
    case 4:
      startPerformance();
      break;
    case 5:
      startCandyPuzzle();
      break;
    case 6:
      startBirthdayChaos();
      break;
    case 7:
      startBoat();
      break;
    case 8:
      gameState.mode = "ending";
      break;
    default:
      gameState.scene++;
      gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 1 — PICKUP
===================================================== */

function startPickupGame() {
  gameState.mode = "pickup";
  gameState.draggingItem = null;
  pickupItems.forEach(i => {
    i.picked = false;
  });

  // 위치 재설정
  pickupItems[0].x = canvas.width * 0.25;
  pickupItems[0].y = canvas.height * 0.55;
  pickupItems[1].x = canvas.width * 0.55;
  pickupItems[1].y = canvas.height * 0.6;
  pickupItems[2].x = canvas.width * 0.4;
  pickupItems[2].y = canvas.height * 0.7;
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

/* =====================================================
   CHAPTER 2 — TAROT
===================================================== */

function startTarot() {
  gameState.mode = "tarot";
  tarotCards.forEach(c => c.flipped = false);
}

function tarotTap() {
  for (let i = 0; i < tarotCards.length; i++) {
    const cx = canvas.width * 0.15 + i * canvas.width * 0.17;
    const cy = canvas.height * 0.5;
    if (distance(gameState.touchX, gameState.touchY, cx, cy) < 50) {
      tarotCards[i].flipped = true;
    }
  }

  if (tarotCards.every(c => c.flipped)) {
    gameState.scene = 2;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 3 — MANSION EXPLORE
===================================================== */

function startExplore() {
  gameState.mode = "explore";
  mansionRooms.forEach(r => r.visited = false);
}

function exploreTap() {
  for (let i = 0; i < mansionRooms.length; i++) {
    const x = canvas.width * 0.2 + i * canvas.width * 0.3;
    const y = canvas.height * 0.5;
    if (distance(gameState.touchX, gameState.touchY, x, y) < 60) {
      mansionRooms[i].visited = true;
    }
  }

  if (mansionRooms.every(r => r.visited)) {
    gameState.scene = 3;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 4 — TIME LOOP
===================================================== */

function startLoopPuzzle() {
  gameState.mode = "loop";
  gameState.subStage = 0;
}

function loopTap() {
  gameState.subStage++;
  if (gameState.subStage >= 3) {
    gameState.scene = 4;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 5 — PERFORMANCE
===================================================== */

function startPerformance() {
  gameState.mode = "performance";
  gameState.score = 0;
}

function performanceTap() {
  gameState.score++;
  if (gameState.score >= 5) {
    gameState.scene = 5;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 6 — CANDY (TOUCH ORDER)
===================================================== */

function startCandyPuzzle() {
  gameState.mode = "candy";
  gameState.candyOrder = [];
  candies.forEach(c => c.selected = false);
}

function candyTap() {
  for (const c of candies) {
    const r = 18 + c.size * 3;
    if (!c.selected && distance(gameState.touchX, gameState.touchY, c.x, c.y) < r) {
      c.selected = true;
      gameState.candyOrder.push(c.size);
      break;
    }
  }

  const correct = [5, 4, 3, 2, 1];

  // 틀리면 리셋
  for (let i = 0; i < gameState.candyOrder.length; i++) {
    if (gameState.candyOrder[i] !== correct[i]) {
      gameState.candyOrder = [];
      candies.forEach(c => c.selected = false);
      return;
    }
  }

  // 성공
  if (gameState.candyOrder.length === correct.length) {
    gameState.scene = 6;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 7 — BIRTHDAY CHAOS
===================================================== */

function startBirthdayChaos() {
  gameState.mode = "chaos";
  gameState.choiceButtons = [
    { text: "독약 막기", result: "win" },
    { text: "마들린 보호", result: "neutral" },
    { text: "증거 찾기", result: "bad" },
  ];
}

function chaosTap() {
  for (const btn of gameState.choiceButtons) {
    if (
      gameState.touchX > btn.x &&
      gameState.touchX < btn.x + btn.w &&
      gameState.touchY > btn.y &&
      gameState.touchY < btn.y + btn.h
    ) {
      gameState.scene = 7;
      gameState.mode = "dialogue";
    }
  }
}

/* =====================================================
   CHAPTER 8 — BOAT
===================================================== */

function startBoat() {
  gameState.mode = "boat";
  gameState.score = 0;
}

function boatTap() {
  gameState.score++;
  if (gameState.score >= 6) {
    gameState.scene = 8;
    gameState.mode = "dialogue";
  }
}

/* =====================================================
   UPDATE LOOP
===================================================== */

function update() {
  if (gameState.mode === "pickup") updatePickup();
}

/* =====================================================
   DRAW SYSTEM
===================================================== */

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // background
  if (gameState.scene === 0) drawParkBackground();
  if (gameState.scene === 1 || gameState.scene === 5) drawApartmentBackground();
  if (gameState.scene === 2 || gameState.scene === 3 || gameState.scene === 6) drawMansionBackground();
  if (gameState.scene === 4) drawCabaretBackground();
  if (gameState.scene === 7) drawStreetBackground();
  if (gameState.scene === 8) drawParkSpringBackground();

  drawCharacters();

  if (gameState.mode === "dialogue") drawDialogue();
  if (gameState.mode === "pickup") drawPickup();
  if (gameState.mode === "tarot") drawTarot();
  if (gameState.mode === "explore") drawExplore();
  if (gameState.mode === "loop") drawLoop();
  if (gameState.mode === "performance") drawPerformance();
  if (gameState.mode === "candy") drawCandy();
  if (gameState.mode === "chaos") drawChaos();
  if (gameState.mode === "boat") drawBoat();
  if (gameState.mode === "ending") drawEnding();
}

/* =====================================================
   BACKGROUNDS
===================================================== */

function drawParkBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#8B9BA5");
  g.addColorStop(1, "#B5C5D3");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // distant hill silhouette
  ctx.fillStyle = "#7a8a92";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height * 0.45);
  ctx.lineTo(canvas.width * 0.3, canvas.height * 0.38);
  ctx.lineTo(canvas.width * 0.6, canvas.height * 0.42);
  ctx.lineTo(canvas.width, canvas.height * 0.35);
  ctx.lineTo(canvas.width, canvas.height * 0.5);
  ctx.closePath();
  ctx.fill();

  // trees
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 110;
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(x, canvas.height * 0.45, 14, 160);
    ctx.beginPath();
    ctx.arc(x + 7, canvas.height * 0.43, 46, 0, Math.PI * 2);
    ctx.fillStyle = "#5f6a6f";
    ctx.fill();
  }

  // bench
  ctx.fillStyle = "#2f2f2f";
  ctx.fillRect(canvas.width * 0.22, canvas.height * 0.62, canvas.width * 0.56, 22);
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.66, canvas.width * 0.5, 12);
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.66, 12, 40);
  ctx.fillRect(canvas.width * 0.73, canvas.height * 0.66, 12, 40);
}

function drawParkSpringBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#b9e2b2");
  g.addColorStop(1, "#eaf6ea");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 110;
    ctx.fillStyle = "#5c7f5a";
    ctx.fillRect(x, canvas.height * 0.45, 14, 160);
    ctx.beginPath();
    ctx.arc(x + 7, canvas.height * 0.43, 46, 0, Math.PI * 2);
    ctx.fillStyle = "#91c788";
    ctx.fill();
  }

  ctx.fillStyle = "#555";
  ctx.fillRect(canvas.width * 0.22, canvas.height * 0.62, canvas.width * 0.56, 22);
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.66, canvas.width * 0.5, 12);
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.66, 12, 40);
  ctx.fillRect(canvas.width * 0.73, canvas.height * 0.66, 12, 40);
}

function drawApartmentBackground() {
  ctx.fillStyle = "#dedede";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // wall texture
  for (let i = 0; i < canvas.width; i += 60) {
    ctx.strokeStyle = "rgba(0,0,0,0.03)";
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }

  // bookshelf
  ctx.fillStyle = "#a9a9a9";
  ctx.fillRect(30, 80, canvas.width * 0.42, 12);
  ctx.fillRect(30, 170, canvas.width * 0.42, 12);
  ctx.fillRect(30, 260, canvas.width * 0.42, 12);

  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = ["#444", "#666", "#888"][i % 3];
    ctx.fillRect(40 + i * 40, 90, 26, 70);
  }

  // desk
  ctx.fillStyle = "#999";
  ctx.fillRect(canvas.width * 0.55, canvas.height * 0.6, canvas.width * 0.35, 40);
  ctx.fillRect(canvas.width * 0.58, canvas.height * 0.64, 20, 80);
  ctx.fillRect(canvas.width * 0.85, canvas.height * 0.64, 20, 80);

  // window
  ctx.fillStyle = "#bfcdd6";
  ctx.fillRect(canvas.width * 0.65, 80, canvas.width * 0.25, 160);
  ctx.strokeStyle = "#888";
  ctx.strokeRect(canvas.width * 0.65, 80, canvas.width * 0.25, 160);
  ctx.beginPath();
  ctx.moveTo(canvas.width * 0.775, 80);
  ctx.lineTo(canvas.width * 0.775, 240);
  ctx.moveTo(canvas.width * 0.65, 160);
  ctx.lineTo(canvas.width * 0.9, 160);
  ctx.stroke();
}

function drawMansionBackground() {
  ctx.fillStyle = "#555";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // wallpaper pattern
  for (let y = 0; y < canvas.height; y += 40) {
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.strokeRect(x + 8, y + 8, 24, 24);
    }
  }

  // heavy curtains
  ctx.fillStyle = "#3b3b3b";
  ctx.fillRect(0, 0, canvas.width * 0.15, canvas.height);
  ctx.fillRect(canvas.width * 0.85, 0, canvas.width * 0.15, canvas.height);

  // fireplace
  ctx.fillStyle = "#333";
  ctx.fillRect(canvas.width * 0.4, canvas.height * 0.55, canvas.width * 0.2, 120);
  ctx.fillStyle = "#222";
  ctx.fillRect(canvas.width * 0.42, canvas.height * 0.6, canvas.width * 0.16, 80);
}

function drawCabaretBackground() {
  ctx.fillStyle = "#2b0000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // velvet curtains
  ctx.fillStyle = "#5a0000";
  ctx.fillRect(0, 0, canvas.width, 140);
  ctx.fillRect(0, canvas.height - 140, canvas.width, 140);

  for (let i = 0; i < canvas.width; i += 60) {
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 140);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, canvas.height - 140);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }

  // stage
  ctx.fillStyle = "#111";
  ctx.fillRect(canvas.width * 0.2, canvas.height * 0.58, canvas.width * 0.6, 120);

  // spotlight
  const g = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height * 0.48,
    40,
    canvas.width / 2,
    canvas.height * 0.48,
    260
  );
  g.addColorStop(0, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawStreetBackground() {
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // pavement
  ctx.fillStyle = "#444";
  ctx.fillRect(0, canvas.height * 0.7, canvas.width, 120);

  for (let i = 0; i < canvas.width; i += 80) {
    ctx.strokeStyle = "#555";
    ctx.strokeRect(i, canvas.height * 0.7, 80, 120);
  }

  // river
  const g = ctx.createLinearGradient(0, canvas.height * 0.45, 0, canvas.height * 0.65);
  g.addColorStop(0, "#223");
  g.addColorStop(1, "#335");
  ctx.fillStyle = g;
  ctx.fillRect(0, canvas.height * 0.45, canvas.width, 120);

  // bridge shadow
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(canvas.width * 0.15, canvas.height * 0.42, canvas.width * 0.7, 20);
}

/* =====================================================
   CHARACTERS — HIGH DETAIL CANVAS DRAWING
===================================================== */

function drawCharacters() {
  if (gameState.scene === 0 || gameState.scene === 8) {
    drawJulie(canvas.width * 0.35, canvas.height * 0.55, "coat");
    drawCeline(canvas.width * 0.6, canvas.height * 0.52, "coat");
  }
  if (gameState.scene === 1 || gameState.scene === 5) {
    drawJulie(canvas.width * 0.35, canvas.height * 0.55, "glasses");
    drawCeline(canvas.width * 0.6, canvas.height * 0.52, "casual");
  }
  if (gameState.scene === 2 || gameState.scene === 3 || gameState.scene === 6) {
    drawJulie(canvas.width * 0.3, canvas.height * 0.55, "coat");
    drawCeline(canvas.width * 0.6, canvas.height * 0.55, "coat");
    drawMadeline(canvas.width * 0.5, canvas.height * 0.58);
  }
  if (gameState.scene === 4) {
    drawCeline(canvas.width * 0.52, canvas.height * 0.52, "magician");
    drawJulie(canvas.width * 0.3, canvas.height * 0.55, "celine");
  }
  if (gameState.scene === 7) {
    drawJulie(canvas.width * 0.35, canvas.height * 0.55, "coat");
    drawCeline(canvas.width * 0.6, canvas.height * 0.55, "coat");
  }
}

/* ---------------- JULIE ---------------- */

function drawJulie(x, y, outfit = "coat") {
  ctx.save();
  ctx.translate(x, y);

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 108, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = "#777";
  ctx.fillRect(-12, 90, 10, 38);
  ctx.fillRect(2, 90, 10, 38);
  ctx.fillStyle = "#444";
  ctx.fillRect(-13, 124, 12, 6);
  ctx.fillRect(1, 124, 12, 6);

  // torso base
  ctx.fillStyle = "#ddd";
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(32, 90);
  ctx.lineTo(-32, 90);
  ctx.closePath();
  ctx.fill();

  // clothing
  if (outfit === "coat") {
    // trench coat
    ctx.fillStyle = "#c7b394";
    ctx.fillRect(-28, 8, 56, 82);

    // lapels
    ctx.fillStyle = "#b19d7f";
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(0, 28);
    ctx.lineTo(10, 8);
    ctx.fill();

    // buttons
    ctx.fillStyle = "#888";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-6, 30 + i * 14, 2, 0, Math.PI * 2);
      ctx.arc(6, 30 + i * 14, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // scarf
    ctx.fillStyle = "#a9a9a9";
    ctx.fillRect(-14, 12, 28, 8);
    ctx.fillRect(-6, 20, 8, 26);
  }

  if (outfit === "glasses") {
    // striped shirt
    ctx.fillStyle = "#eee";
    ctx.fillRect(-28, 10, 56, 80);
    ctx.strokeStyle = "#bbb";
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(-28, 16 + i * 7);
      ctx.lineTo(28, 16 + i * 7);
      ctx.stroke();
    }
  }

  if (outfit === "celine") {
    // red borrowed outfit
    ctx.fillStyle = "#b22222";
    ctx.fillRect(-28, 10, 56, 80);
    ctx.fillStyle = "#881818";
    ctx.fillRect(-28, 50, 56, 40);
  }

  // arms
  ctx.fillStyle = "#ddd";
  ctx.fillRect(-36, 20, 10, 48);
  ctx.fillRect(26, 20, 10, 48);

  // hands
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(-31, 68, 6, 0, Math.PI * 2);
  ctx.arc(31, 68, 6, 0, Math.PI * 2);
  ctx.fill();

  // neck
  ctx.fillStyle = "#eee";
  ctx.fillRect(-6, -2, 12, 8);

  // head
  ctx.fillStyle = "#f2f2f2";
  ctx.beginPath();
  ctx.arc(0, -22, 18, 0, Math.PI * 2);
  ctx.fill();

  // hair — short orange perm (multiple curls)
  ctx.fillStyle = "#ff8c42";
  for (let y2 = -36; y2 <= -20; y2 += 6) {
    for (let x2 = -12; x2 <= 12; x2 += 6) {
      ctx.beginPath();
      ctx.arc(x2, y2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // hair outline
  ctx.strokeStyle = "#e57932";
  ctx.beginPath();
  ctx.arc(0, -26, 18, Math.PI, 0);
  ctx.stroke();

  // eyebrows
  ctx.strokeStyle = "#a85a24";
  ctx.beginPath();
  ctx.moveTo(-10, -26);
  ctx.lineTo(-2, -27);
  ctx.moveTo(2, -27);
  ctx.lineTo(10, -26);
  ctx.stroke();

  // eyes
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-6, -22, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // eyelids (slightly shy look)
  ctx.strokeStyle = "#777";
  ctx.beginPath();
  ctx.moveTo(-9, -24);
  ctx.lineTo(-3, -24);
  ctx.moveTo(3, -24);
  ctx.lineTo(9, -24);
  ctx.stroke();

  // nose
  ctx.strokeStyle = "#bbb";
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(1, -16);
  ctx.stroke();

  // mouth
  ctx.strokeStyle = "#666";
  ctx.beginPath();
  ctx.arc(0, -14, 6, 0, Math.PI * 0.9);
  ctx.stroke();

  // glasses
  if (outfit === "glasses") {
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-7, -22, 6, 0, Math.PI * 2);
    ctx.arc(7, -22, 6, 0, Math.PI * 2);
    ctx.moveTo(-1, -22);
    ctx.lineTo(1, -22);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  // book (always)
  ctx.fillStyle = "#222";
  ctx.fillRect(-34, 40, 18, 26);
  ctx.fillStyle = "#444";
  ctx.fillRect(-34, 40, 4, 26);
  ctx.fillStyle = "#666";
  ctx.fillRect(-30, 40, 2, 26);

  ctx.restore();
}

/* ---------------- CELINE ---------------- */

function drawCeline(x, y, outfit = "coat") {
  ctx.save();
  ctx.translate(x, y);

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 112, 28, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = "#111";
  ctx.fillRect(-14, 92, 12, 42);
  ctx.fillRect(2, 92, 12, 42);
  ctx.fillStyle = "#000";
  ctx.fillRect(-15, 132, 14, 6);
  ctx.fillRect(1, 132, 14, 6);

  // torso base
  ctx.fillStyle = "#ddd";
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(32, 100);
  ctx.lineTo(-32, 100);
  ctx.closePath();
  ctx.fill();

  // clothing
  if (outfit === "coat") {
    // red coat
    ctx.fillStyle = "#b22222";
    ctx.fillRect(-28, 8, 56, 92);

    // seams
    ctx.strokeStyle = "#8b1a1a";
    ctx.beginPath();
    ctx.moveTo(-20, 8);
    ctx.lineTo(-20, 100);
    ctx.moveTo(20, 8);
    ctx.lineTo(20, 100);
    ctx.stroke();

    // belt
    ctx.fillStyle = "#8b1a1a";
    ctx.fillRect(-28, 48, 56, 6);
  }

  if (outfit === "casual") {
    // black top
    ctx.fillStyle = "#222";
    ctx.fillRect(-28, 10, 56, 46);

    // patterned skirt
    ctx.fillStyle = "#444";
    ctx.fillRect(-28, 56, 56, 44);
    ctx.strokeStyle = "#666";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-28 + i * 10, 56);
      ctx.lineTo(-18 + i * 10, 100);
      ctx.stroke();
    }
  }

  if (outfit === "magician") {
    // black dress
    ctx.fillStyle = "#111";
    ctx.fillRect(-28, 10, 56, 90);

    // sequins
    ctx.fillStyle = "#333";
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.arc(-20 + Math.random() * 40, 20 + Math.random() * 70, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // cape
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.moveTo(-42, 8);
    ctx.lineTo(42, 8);
    ctx.lineTo(0, 140);
    ctx.closePath();
    ctx.fill();

    // top hat
    ctx.fillStyle = "#000";
    ctx.fillRect(-18, -62, 36, 34);
    ctx.fillRect(-24, -30, 48, 8);
    ctx.fillStyle = "#333";
    ctx.fillRect(-18, -50, 36, 4);
  }

  // arms
  ctx.fillStyle = "#ddd";
  ctx.fillRect(-36, 20, 10, 54);
  ctx.fillRect(26, 20, 10, 54);

  // hands
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(-31, 76, 6, 0, Math.PI * 2);
  ctx.arc(31, 76, 6, 0, Math.PI * 2);
  ctx.fill();

  // neck
  ctx.fillStyle = "#eee";
  ctx.fillRect(-6, -2, 12, 8);

  // head
  ctx.fillStyle = "#f5f5f5";
  ctx.beginPath();
  ctx.arc(0, -24, 18, 0, Math.PI * 2);
  ctx.fill();

  /* ---- FIXED FACE VISIBILITY ---- */

  // hair back layer
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(0, -26, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, -26, 40, 34);

  // bangs (raised so eyes visible)
  ctx.fillStyle = "#0a0a0a";
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(0, -22);
  ctx.lineTo(14, -30);
  ctx.closePath();
  ctx.fill();

  // eyebrows
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-9, -28);
  ctx.lineTo(-2, -27);
  ctx.moveTo(2, -27);
  ctx.lineTo(9, -28);
  ctx.stroke();

  // eyes (bigger & higher contrast)
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(-6, -23, 3, 0, Math.PI * 2);
  ctx.arc(6, -23, 3, 0, Math.PI * 2);
  ctx.fill();

  // eyeliner flick
  ctx.strokeStyle = "#000";
  ctx.beginPath();
  ctx.moveTo(-9, -23);
  ctx.lineTo(-13, -24);
  ctx.moveTo(9, -23);
  ctx.lineTo(13, -24);
  ctx.stroke();

  // nose
  ctx.strokeStyle = "#bbb";
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(1, -17);
  ctx.stroke();

  // mouth — mischievous smile
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -15);
  ctx.quadraticCurveTo(2, -10, 10, -15);
  ctx.stroke();
  ctx.lineWidth = 1;

  ctx.restore();
}

/* ---------------- MADELINE ---------------- */

function drawMadeline(x, y) {
  ctx.save();
  ctx.translate(x, y);

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 106, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.fillStyle = "#ddd";
  ctx.fillRect(-10, 88, 8, 34);
  ctx.fillRect(2, 88, 8, 34);
  ctx.fillStyle = "#ccc";
  ctx.fillRect(-11, 120, 10, 5);
  ctx.fillRect(1, 120, 10, 5);

  // dress
  ctx.fillStyle = "#f4f4f4";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(36, 90);
  ctx.lineTo(-36, 90);
  ctx.closePath();
  ctx.fill();

  // lace hem
  ctx.strokeStyle = "#ddd";
  for (let i = -30; i <= 30; i += 6) {
    ctx.beginPath();
    ctx.arc(i, 86, 3, 0, Math.PI);
    ctx.stroke();
  }

  // waist ribbon
  ctx.fillStyle = "#ddd";
  ctx.fillRect(-20, 40, 40, 6);
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(6, 48);
  ctx.lineTo(0, 52);
  ctx.lineTo(-6, 48);
  ctx.closePath();
  ctx.fill();

  // arms
  ctx.fillStyle = "#eee";
  ctx.fillRect(-34, 20, 10, 50);
  ctx.fillRect(24, 20, 10, 50);

  // hands
  ctx.fillStyle = "#f0f0f0";
  ctx.beginPath();
  ctx.arc(-29, 70, 5, 0, Math.PI * 2);
  ctx.arc(29, 70, 5, 0, Math.PI * 2);
  ctx.fill();

  // neck
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(-5, -2, 10, 8);

  // head
  ctx.fillStyle = "#fafafa";
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.fill();

  // hair — blonde bob
  ctx.fillStyle = "#f2d57c";
  ctx.beginPath();
  ctx.arc(0, -24, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-18, -24, 36, 20);

  // side strands
  ctx.fillRect(-18, -24, 6, 26);
  ctx.fillRect(12, -24, 6, 26);

  // sleepy eyelids
  ctx.strokeStyle = "#bbb";
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(-2, -22);
  ctx.moveTo(2, -22);
  ctx.lineTo(8, -22);
  ctx.stroke();

  // mouth
  ctx.strokeStyle = "#ccc";
  ctx.beginPath();
  ctx.moveTo(-3, -16);
  ctx.lineTo(3, -16);
  ctx.stroke();

  ctx.restore();
}

/* =====================================================
   UI DRAWING
===================================================== */

function drawDialogue() {
  const h = 140;
  ctx.fillStyle = "rgba(0,0,0,0.78)";
  ctx.fillRect(0, canvas.height - h, canvas.width, h);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "left";
  wrapText(
    scenes[gameState.scene].dialogues[gameState.dialogueIndex],
    20,
    canvas.height - h + 38,
    canvas.width - 40,
    26
  );

  ctx.font = "12px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("탭해서 계속", canvas.width - 16, canvas.height - 16);
}

function drawPickup() {
  // bag area
  bagArea.x = canvas.width * 0.28;
  bagArea.y = canvas.height * 0.8;
  bagArea.w = canvas.width * 0.44;
  bagArea.h = 70;

  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(bagArea.x, bagArea.y, bagArea.w, bagArea.h);
  ctx.strokeStyle = "#fff";
  ctx.strokeRect(bagArea.x, bagArea.y, bagArea.w, bagArea.h);
  ctx.fillStyle = "#fff";
  ctx.font = "15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("아이템을 이곳으로 드래그", bagArea.x + bagArea.w / 2, bagArea.y + 42);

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

function drawTarot() {
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, canvas.height * 0.32, canvas.width, canvas.height * 0.36);

  for (let i = 0; i < tarotCards.length; i++) {
    const x = canvas.width * 0.15 + i * canvas.width * 0.17;
    const y = canvas.height * 0.5;
    ctx.fillStyle = tarotCards[i].flipped ? "#fff" : "#000";
    ctx.fillRect(x - 40, y - 60, 80, 120);
    ctx.strokeStyle = "#999";
    ctx.strokeRect(x - 40, y - 60, 80, 120);

    ctx.fillStyle = tarotCards[i].flipped ? "#000" : "#fff";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(tarotCards[i].name, x, y);
  }

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.fillText("카드를 탭해서 모두 뒤집으세요", canvas.width / 2, canvas.height * 0.72);
}

function drawExplore() {
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, canvas.height * 0.32, canvas.width, canvas.height * 0.36);

  for (let i = 0; i < mansionRooms.length; i++) {
    const x = canvas.width * 0.2 + i * canvas.width * 0.3;
    const y = canvas.height * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 60, 0, Math.PI * 2);
    ctx.fillStyle = mansionRooms[i].visited ? "#aaa" : "#fff";
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.stroke();
    ctx.fillStyle = "#000";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(mansionRooms[i].name, x, y + 4);
  }

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.fillText("방을 모두 탐색하세요", canvas.width / 2, canvas.height * 0.72);
}

function drawLoop() {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("같은 장면이 반복된다...", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText("화면을 탭해 기억을 되찾으세요", canvas.width / 2, canvas.height * 0.55);
  ctx.font = "12px sans-serif";
  ctx.fillText(`진행도: ${gameState.subStage} / 3`, canvas.width / 2, canvas.height * 0.6);
}

function drawPerformance() {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("타이밍에 맞춰 탭!", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText(`성공: ${gameState.score} / 5`, canvas.width / 2, canvas.height * 0.55);
}

function drawCandy() {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, canvas.height * 0.32, canvas.width, canvas.height * 0.36);

  for (const c of candies) {
    const r = 18 + c.size * 3;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, r);
    if (c.color === "pink") {
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#ff9ad5");
    } else if (c.color === "purple") {
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#b57cff");
    } else if (c.color === "lavender") {
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#d1b3ff");
    } else if (c.color === "red") {
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#ff4a4a");
    } else {
      grad.addColorStop(0, "#fff");
      grad.addColorStop(1, "#990000");
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = c.selected ? "#00ffcc" : "#333";
    ctx.lineWidth = c.selected ? 3 : 1;
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("큰 사탕부터 작은 사탕까지 순서대로 탭", canvas.width / 2, canvas.height * 0.72);
}

function drawChaos() {
  const startY = canvas.height * 0.4;
  gameState.choiceButtons.forEach((btn, i) => {
    const x = canvas.width * 0.2;
    const y = startY + i * 70;
    const w = canvas.width * 0.6;
    const h = 50;

    btn.x = x;
    btn.y = y;
    btn.w = w;
    btn.h = h;

    ctx.fillStyle = "#fff";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#000";
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = "#000";
    ctx.font = "16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(btn.text, x + w / 2, y + 32);
  });

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("빠르게 행동을 선택하세요", canvas.width / 2, startY - 30);
}

function drawBoat() {
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("좌우 탭으로 노를 저으세요", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText(`진행도: ${gameState.score} / 6`, canvas.width / 2, canvas.height * 0.55);
}

function drawEnding() {
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.4);

  ctx.fillStyle = "#fff";
  ctx.font = "20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("끝.", canvas.width / 2, canvas.height * 0.5);
  ctx.font = "14px sans-serif";
  ctx.fillText("다시 시작하려면 새로고침", canvas.width / 2, canvas.height * 0.57);
}

/* =====================================================
   UTILITIES
===================================================== */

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

/* =====================================================
   MAIN LOOP
===================================================== */

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();