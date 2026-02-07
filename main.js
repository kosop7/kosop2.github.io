/* =====================================================
   CELINE & JULIE — FULL STORY CANVAS GAME
   Single JS File
   Mobile Portrait 9:16
   No images, Canvas only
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
  mode: "dialogue", 
  inventory: [],
  memoryPieces: [],
  draggingItem: null,
  touchX: 0,
  touchY: 0,
  choiceButtons: [],
  subStage: 0,
  score: 0,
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
  // 0 — 몽마르뜨 공원
  {
    name: "몽마르뜨 공원",
    dialogues: [
      "줄리: (벤치에 앉아 \"실용 마술 교범\" 읽음)",
      "셀린느: (지나가며 물건을 떨어뜨림 - 스카프, 열쇠, 마술봉)",
      "줄리: \"잠깐, 이거 좀 적어줘요...\""
    ]
  },
  // 1 — 줄리 아파트
  {
    name: "줄리의 아파트",
    dialogues: [
      "줄리: \"나 쫓아다니는 자인줄 알았어\"",
      "셀린느: \"어디 쉴 데가 있어야겠네\"",
      "(타로카드 읽기 장면)"
    ]
  },
  // 2 — 저택 앞
  {
    name: "저택 앞",
    dialogues: [
      "셀린느: \"그 집 주소가 어떻게 된다구?\"",
      "줄리: \"뽐므의 나딜가 7a\"",
      "(문고리 터치 시 안으로 들어감)"
    ]
  },
  // 3 — 저택 내부 가족
  {
    name: "저택 내부",
    dialogues: [
      "까미유: \"마들린, 베게 밑에 숨지 말라고 했잖아\"",
      "소피: \"이 일엔 참견 말아요, 올리비에\"",
      "올리비에: \"글쎄, 모르겠네요...\""
    ]
  },
  // 4 — 카바레
  {
    name: "카바레 클럽",
    dialogues: [
      "셀린느: (무대 위에서) \"나는 문학소녀에요...\"",
      "(뒤에서 줄리가 구경함)"
    ]
  },
  // 5 — 밤의 아파트
  {
    name: "줄리의 아파트 (밤)",
    dialogues: [
      "줄리: \"하나도 기억 안 나\"",
      "셀린느: \"좋아, 같이 가자구!\"",
      "(사탕 조합하기)"
    ]
  },
  // 6 — 마들린 생일
  {
    name: "마들린 생일",
    dialogues: [
      "소피: \"생일 축하해, 마들린!\"",
      "까미유: (나딸리의 옷을 입고) \"이 옷이, 정말요?\""
    ]
  },
  // 7 — 탈출
  {
    name: "탈출",
    dialogues: [
      "줄리: \"다시 못 돌아오면 어쩐다지?\"",
      "셀린느: \"다행히 우리 수중엔... 공룡 눈알과 토끼풀이 있어\"",
      "(보트 타기)"
    ]
  },
  // 8 — 엔딩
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

// Chapter 1 — Pickup
const pickupItems = [
  { name: "스카프", x: 120, y: 420, r: 36, picked: false },
  { name: "열쇠", x: 260, y: 520, r: 28, picked: false },
  { name: "마술봉", x: 180, y: 640, r: 30, picked: false },
];
const bagArea = { x: 0, y: 0, w: 0, h: 0 };

// Chapter 2 — Tarot
const tarotCards = [
  { name: "매달린 사람", flipped: false },
  { name: "전차", flipped: false },
  { name: "은둔자", flipped: false },
  { name: "태양", flipped: false },
  { name: "죽음", flipped: false },
];

// Chapter 3 — Mansion Explore
const mansionRooms = [
  { name: "서재", visited: false },
  { name: "거실", visited: false },
  { name: "어린이 방", visited: false },
];

// Chapter 6 — Candy Puzzle
const candies = [
  { size: 5, color: "pink", x: 80, y: 420 },
  { size: 4, color: "purple", x: 160, y: 420 },
  { size: 3, color: "lavender", x: 240, y: 420 },
  { size: 2, color: "red", x: 320, y: 420 },
  { size: 1, color: "darkred", x: 400, y: 420 },
];

/* =====================================================
   FLOW CONTROL
===================================================== */

function handleTap() {
  if (gameState.mode === "dialogue") nextDialogue();
  else if (gameState.mode === "tarot") tarotTap();
  else if (gameState.mode === "explore") exploreTap();
  else if (gameState.mode === "choice") choiceTap();
  else if (gameState.mode === "performance") performanceTap();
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
    default:
      gameState.scene++;
      gameState.mode = "dialogue";
  }
}

/* =====================================================
   CHAPTER 1 — PICKUP MINI GAME
===================================================== */

function startPickupGame() {
  gameState.mode = "pickup";
  pickupItems.forEach(i => i.picked = false);
  gameState.draggingItem = null;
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
    const cx = canvas.width * 0.2 + i * canvas.width * 0.15;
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
    const x = canvas.width * 0.25 + i * canvas.width * 0.25;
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
   CHAPTER 4 — TIME LOOP PUZZLE (SIMPLIFIED)
===================================================== */

function startLoopPuzzle() {
  gameState.mode = "loop";
  gameState.subStage = 0;
}

function updateLoop() {
  if (isTouching) {
    gameState.subStage++;
    isTouching = false;
  }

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
   CHAPTER 6 — CANDY PUZZLE
===================================================== */

function startCandyPuzzle() {
  gameState.mode = "candy";
  gameState.draggingItem = null;
}

function updateCandy() {
  const x = gameState.touchX;
  const y = gameState.touchY;

  if (isTouching && !gameState.draggingItem) {
    for (const c of candies) {
      if (distance(x, y, c.x, c.y) < 28) {
        gameState.draggingItem = c;
        break;
      }
    }
  }

  if (gameState.draggingItem) {
    gameState.draggingItem.x = x;
    gameState.draggingItem.y = y;
  }

  if (!isTouching && gameState.draggingItem) {
    gameState.draggingItem = null;

    const sorted = [...candies].sort((a, b) => b.size - a.size);
    let ok = true;
    for (let i = 0; i < candies.length; i++) {
      if (candies[i] !== sorted[i]) ok = false;
    }

    if (ok) {
      gameState.scene = 6;
      gameState.mode = "dialogue";
    }
  }
}

/* =====================================================
   CHAPTER 7 — BIRTHDAY CHAOS
===================================================== */

function startBirthdayChaos() {
  gameState.mode = "choice";
  gameState.choiceButtons = [
    { text: "독약 막기", action: () => winEnding() },
    { text: "마들린 보호", action: () => neutralEnding() },
    { text: "증거 찾기", action: () => badEnding() },
  ];
}

function choiceTap() {
  for (const btn of gameState.choiceButtons) {
    if (
      gameState.touchX > btn.x &&
      gameState.touchX < btn.x + btn.w &&
      gameState.touchY > btn.y &&
      gameState.touchY < btn.y + btn.h
    ) {
      btn.action();
    }
  }
}

function winEnding() {
  gameState.scene = 7;
  gameState.mode = "dialogue";
}
function neutralEnding() {
  gameState.scene = 7;
  gameState.mode = "dialogue";
}
function badEnding() {
  gameState.scene = 7;
  gameState.mode = "dialogue";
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
  if (gameState.mode === "loop") updateLoop();
  if (gameState.mode === "candy") updateCandy();
}

/* =====================================================
   DRAWING SYSTEM
===================================================== */

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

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
  if (gameState.mode === "choice") drawChoices();
  if (gameState.mode === "boat") drawBoat();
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

  // trees
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 100;
    ctx.fillStyle = "#444";
    ctx.fillRect(x, canvas.height * 0.45, 12, 140);
    ctx.beginPath();
    ctx.arc(x + 6, canvas.height * 0.43, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#666";
    ctx.fill();
  }

  // bench
  ctx.fillStyle = "#333";
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.62, canvas.width * 0.5, 22);
  ctx.fillRect(canvas.width * 0.28, canvas.height * 0.66, canvas.width * 0.44, 12);
}

function drawParkSpringBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#B7D7A8");
  g.addColorStop(1, "#E8F5E9");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 100;
    ctx.fillStyle = "#5A7F4B";
    ctx.fillRect(x, canvas.height * 0.45, 12, 140);
    ctx.beginPath();
    ctx.arc(x + 6, canvas.height * 0.43, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#8BC34A";
    ctx.fill();
  }

  ctx.fillStyle = "#555";
  ctx.fillRect(canvas.width * 0.25, canvas.height * 0.62, canvas.width * 0.5, 22);
  ctx.fillRect(canvas.width * 0.28, canvas.height * 0.66, canvas.width * 0.44, 12);
}

function drawApartmentBackground() {
  ctx.fillStyle = "#ddd";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // shelves
  ctx.fillStyle = "#aaa";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(40, 80 + i * 90, canvas.width * 0.4, 14);
  }

  // window
  ctx.fillStyle = "#bbb";
  ctx.fillRect(canvas.width * 0.65, 100, canvas.width * 0.25, 160);
}

function drawMansionBackground() {
  ctx.fillStyle = "#555";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // walls panels
  ctx.fillStyle = "#666";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(40 + i * 100, 120, 80, 200);
  }

  // fireplace
  ctx.fillStyle = "#333";
  ctx.fillRect(canvas.width * 0.4, canvas.height * 0.55, canvas.width * 0.2, 120);
}

function drawCabaretBackground() {
  ctx.fillStyle = "#300";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // curtains
  ctx.fillStyle = "#600";
  ctx.fillRect(0, 0, canvas.width, 140);
  ctx.fillRect(0, canvas.height - 140, canvas.width, 140);

  // stage
  ctx.fillStyle = "#111";
  ctx.fillRect(canvas.width * 0.2, canvas.height * 0.55, canvas.width * 0.6, 120);
}

function drawStreetBackground() {
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#444";
  ctx.fillRect(0, canvas.height * 0.7, canvas.width, 120);

  // river
  ctx.fillStyle = "#335";
  ctx.fillRect(0, canvas.height * 0.45, canvas.width, 120);
}

/* =====================================================
   CHARACTERS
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
    drawMadeline(canvas.width * 0.5, canvas.height * 0.55);
  }
  if (gameState.scene === 4) {
    drawCeline(canvas.width * 0.5, canvas.height * 0.5, "magician");
    drawJulie(canvas.width * 0.3, canvas.height * 0.55, "celine");
  }
  if (gameState.scene === 7) {
    drawJulie(canvas.width * 0.35, canvas.height * 0.55, "coat");
    drawCeline(canvas.width * 0.6, canvas.height * 0.55, "coat");
  }
}

function drawJulie(x, y, outfit = "coat") {
  ctx.save();
  ctx.translate(x, y);

  // BODY
  ctx.fillStyle = "#ccc";
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(32, 90);
  ctx.lineTo(-32, 90);
  ctx.closePath();
  ctx.fill();

  // CLOTHING
  if (outfit === "coat") {
    ctx.fillStyle = "#bca98a";
    ctx.fillRect(-28, 10, 56, 80);
    ctx.fillStyle = "#aaa";
    ctx.fillRect(-12, 14, 24, 10); // scarf
  }
  if (outfit === "glasses") {
    ctx.fillStyle = "#dde";
    ctx.fillRect(-26, 10, 52, 80);
  }
  if (outfit === "celine") {
    ctx.fillStyle = "#b22222";
    ctx.fillRect(-28, 10, 56, 80);
  }

  // HEAD
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(0, -20, 18, 0, Math.PI * 2);
  ctx.fill();

  // HAIR — short orange perm
  ctx.fillStyle = "#ff8c42";
  for (let i = -14; i <= 14; i += 7) {
    ctx.beginPath();
    ctx.arc(i, -28, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // EYES
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(-6, -20, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -20, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // MOUTH
  ctx.strokeStyle = "#333";
  ctx.beginPath();
  ctx.arc(0, -16, 6, 0, Math.PI * 0.8);
  ctx.stroke();

  // GLASSES
  if (outfit === "glasses") {
    ctx.strokeStyle = "#444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-6, -20, 6, 0, Math.PI * 2);
    ctx.arc(6, -20, 6, 0, Math.PI * 2);
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -20);
    ctx.stroke();
  }

  // BOOK
  ctx.fillStyle = "#222";
  ctx.fillRect(-28, 36, 18, 24);

  ctx.restore();
}

function drawCeline(x, y, outfit = "coat") {
  ctx.save();
  ctx.translate(x, y);

  // BODY
  ctx.fillStyle = "#ccc";
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(32, 100);
  ctx.lineTo(-32, 100);
  ctx.closePath();
  ctx.fill();

  // CLOTHING
  if (outfit === "coat") {
    ctx.fillStyle = "#b22222";
    ctx.fillRect(-28, 10, 56, 90);
  }
  if (outfit === "casual") {
    ctx.fillStyle = "#222";
    ctx.fillRect(-28, 10, 56, 90);
    ctx.fillStyle = "#555";
    ctx.fillRect(-28, 50, 56, 40);
  }
  if (outfit === "magician") {
    ctx.fillStyle = "#111";
    ctx.fillRect(-28, 10, 56, 90);
    // cape
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.moveTo(-40, 10);
    ctx.lineTo(40, 10);
    ctx.lineTo(0, 130);
    ctx.closePath();
    ctx.fill();
    // top hat
    ctx.fillStyle = "#000";
    ctx.fillRect(-18, -56, 36, 30);
    ctx.fillRect(-24, -26, 48, 8);
  }

  // LEGS
  ctx.fillStyle = "#111";
  ctx.fillRect(-14, 100, 12, 40);
  ctx.fillRect(2, 100, 12, 40);

  // HEAD
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.arc(0, -22, 18, 0, Math.PI * 2);
  ctx.fill();

  // HAIR — long black straight
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(0, -24, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-20, -24, 40, 32);

  // EYES
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(-6, -22, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // SMIRK
  ctx.strokeStyle = "#111";
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.quadraticCurveTo(0, -12, 8, -16);
  ctx.stroke();

  ctx.restore();
}

function drawMadeline(x, y) {
  ctx.save();
  ctx.translate(x, y);

  // DRESS
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.lineTo(34, 90);
  ctx.lineTo(-34, 90);
  ctx.closePath();
  ctx.fill();

  // HEAD
  ctx.fillStyle = "#f5f5f5";
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.fill();

  // HAIR — blonde bob
  ctx.fillStyle = "#f5d76e";
  ctx.beginPath();
  ctx.arc(0, -24, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-18, -24, 36, 18);

  // EYES — sleepy
  ctx.strokeStyle = "#aaa";
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(-2, -20);
  ctx.moveTo(2, -20);
  ctx.lineTo(6, -20);
  ctx.stroke();

  ctx.restore();
}

/* =====================================================
   UI DRAWS
===================================================== */

function drawDialogue() {
  const h = 130;
  ctx.fillStyle = "rgba(0,0,0,0.75)";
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
  ctx.textAlign = "right";
  ctx.fillText("탭해서 계속", canvas.width - 16, canvas.height - 14);
}

function drawPickup() {
  // bag area
  bagArea.x = canvas.width * 0.3;
  bagArea.y = canvas.height * 0.78;
  bagArea.w = canvas.width * 0.4;
  bagArea.h = 70;

  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(bagArea.x, bagArea.y, bagArea.w, bagArea.h);
  ctx.fillStyle = "#fff";
  ctx.font = "16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("가방에 드래그해서 주우세요", bagArea.x + bagArea.w / 2, bagArea.y + 42);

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
  ctx.fillStyle = "#222";
  ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.4);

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
  ctx.fillText("카드를 탭해서 뒤집으세요", canvas.width / 2, canvas.height * 0.7);
}

function drawExplore() {
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.4);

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
  ctx.fillText("방을 탭해 탐색하세요", canvas.width / 2, canvas.height * 0.7);
}

function drawLoop() {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("같은 장면이 반복된다...", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText("화면을 탭해 기억을 회복하세요", canvas.width / 2, canvas.height * 0.55);
}

function drawPerformance() {
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("타이밍에 맞춰 탭!", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText(`성공 횟수: ${gameState.score} / 5`, canvas.width / 2, canvas.height * 0.55);
}

function drawCandy() {
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  ctx.fillRect(0, canvas.height * 0.3, canvas.width, canvas.height * 0.4);

  for (const c of candies) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 24 + c.size * 2, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, 28);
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
    ctx.strokeStyle = "#333";
    ctx.stroke();
  }

  ctx.fillStyle = "#fff";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("큰 사탕 → 작은 사탕 순으로 정렬하세요", canvas.width / 2, canvas.height * 0.7);
}

function drawChoices() {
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
}

function drawBoat() {
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillRect(0, canvas.height * 0.35, canvas.width, canvas.height * 0.3);

  ctx.fillStyle = "#fff";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("좌우 탭으로 노를 저으세요", canvas.width / 2, canvas.height * 0.48);
  ctx.font = "14px sans-serif";
  ctx.fillText(`진행도: ${gameState.score} / 6`, canvas.width / 2, canvas.height * 0.55);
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