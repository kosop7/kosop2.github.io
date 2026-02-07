/* =========================================================
   셀린느와 줄리 배타러 가다
   단일 JS 캔버스 기반 모바일 웹 게임
   ========================================================= */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const dialogueBox = document.getElementById("dialogue");
const choicesBox = document.getElementById("choices");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const W = () => canvas.width;
const H = () => canvas.height;

let lastTime = 0;

/* =========================================================
   유틸
   ========================================================= */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/* =========================================================
   터치 입력 시스템
   ========================================================= */

let touches = [];
let justTapped = false;
let tapPos = { x: 0, y: 0 };
let dragging = false;
let dragPos = { x: 0, y: 0 };

canvas.addEventListener("touchstart", e => {
  const t = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  tapPos.x = t.clientX - rect.left;
  tapPos.y = t.clientY - rect.top;
  justTapped = true;
  dragging = true;
  dragPos = { ...tapPos };
});

canvas.addEventListener("touchmove", e => {
  if (!dragging) return;
  const t = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  dragPos.x = t.clientX - rect.left;
  dragPos.y = t.clientY - rect.top;
});

canvas.addEventListener("touchend", e => {
  dragging = false;
});

/* =========================================================
   전역 게임 상태
   ========================================================= */

let gameState = {
  scene: 0,
  subState: "dialogue",
  dialogueIndex: 0,
  inventory: [],
  memoryPieces: [],
  flags: {},
  ending: null
};

/* =========================================================
   캐릭터 캔버스 렌더링 (극도로 세세한 벡터 스타일)
   ========================================================= */

function drawJuliette(x, y, scale, outfit = "early", mood = "neutral") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 몸통
  ctx.fillStyle = "#ddd";
  ctx.beginPath();
  ctx.roundRect(-18, 30, 36, 60, 10);
  ctx.fill();

  // 코트
  if (outfit === "early") {
    ctx.fillStyle = "#c8b89a";
    ctx.beginPath();
    ctx.roundRect(-22, 28, 44, 70, 12);
    ctx.fill();

    // 스카프
    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.ellipse(0, 35, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (outfit === "mid") {
    // 스트라이프 티셔츠
    ctx.fillStyle = "#eee";
    ctx.beginPath();
    ctx.roundRect(-20, 30, 40, 60, 10);
    ctx.fill();
    ctx.strokeStyle = "#bbb";
    for (let i = -16; i < 16; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 35);
      ctx.lineTo(i, 85);
      ctx.stroke();
    }
  }

  if (outfit === "late") {
    ctx.fillStyle = "#f0f0f0";
    ctx.beginPath();
    ctx.roundRect(-20, 30, 40, 60, 10);
    ctx.fill();
    ctx.fillStyle = "#ddd";
    ctx.beginPath();
    ctx.roundRect(-22, 70, 44, 30, 10);
    ctx.fill();
  }

  // 다리
  ctx.fillStyle = "#aaa";
  ctx.fillRect(-12, 90, 10, 30);
  ctx.fillRect(2, 90, 10, 30);

  // 팔
  ctx.fillStyle = "#ccc";
  ctx.fillRect(-28, 38, 8, 40);
  ctx.fillRect(20, 38, 8, 40);

  // 머리
  ctx.fillStyle = "#ffe0cc";
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 (주황 뽀글머리)
  ctx.fillStyle = "#e67e22";
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 / 16) * i;
    const rx = Math.cos(a) * 22;
    const ry = Math.sin(a) * 22;
    ctx.beginPath();
    ctx.arc(rx, ry - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 안경
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-7, -2, 6, 0, Math.PI * 2);
  ctx.arc(7, -2, 6, 0, Math.PI * 2);
  ctx.moveTo(-1, -2);
  ctx.lineTo(1, -2);
  ctx.stroke();

  // 눈
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-7, -2, 2, 0, Math.PI * 2);
  ctx.arc(7, -2, 2, 0, Math.PI * 2);
  ctx.fill();

  // 입
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  if (mood === "shy") {
    ctx.arc(0, 6, 4, 0, Math.PI);
  } else if (mood === "happy") {
    ctx.arc(0, 6, 6, 0, Math.PI);
  } else {
    ctx.moveTo(-4, 6);
    ctx.lineTo(4, 6);
  }
  ctx.stroke();

  // 책
  ctx.fillStyle = "#999";
  ctx.beginPath();
  ctx.roundRect(12, 55, 16, 22, 3);
  ctx.fill();

  ctx.restore();
}

function drawCeline(x, y, scale, outfit = "early", mood = "smirk") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 몸통
  ctx.fillStyle = "#ddd";
  ctx.beginPath();
  ctx.roundRect(-18, 30, 36, 60, 10);
  ctx.fill();

  if (outfit === "early") {
    // 빨간 코트
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.roundRect(-22, 28, 44, 70, 12);
    ctx.fill();

    // 모자
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.arc(0, -22, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-16, -22, 32, 6);
  }

  if (outfit === "mid") {
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.roundRect(-20, 30, 40, 50, 10);
    ctx.fill();
    ctx.fillStyle = "#666";
    ctx.beginPath();
    ctx.roundRect(-20, 80, 40, 20, 8);
    ctx.fill();
  }

  if (outfit === "magician") {
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.roundRect(-22, 28, 44, 70, 12);
    ctx.fill();

    // 망토
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.moveTo(-22, 28);
    ctx.lineTo(-40, 110);
    ctx.lineTo(40, 110);
    ctx.lineTo(22, 28);
    ctx.closePath();
    ctx.fill();

    // 탑햇
    ctx.fillStyle = "#111";
    ctx.fillRect(-14, -40, 28, 20);
    ctx.fillRect(-18, -22, 36, 6);
  }

  // 다리
  ctx.fillStyle = "#111";
  ctx.fillRect(-12, 90, 10, 30);
  ctx.fillRect(2, 90, 10, 30);

  // 팔
  ctx.fillStyle = "#ccc";
  ctx.fillRect(-28, 38, 8, 40);
  ctx.fillRect(20, 38, 8, 40);

  // 머리
  ctx.fillStyle = "#ffe0cc";
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 (검정 긴 생머리)
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.moveTo(-22, -5);
  ctx.quadraticCurveTo(-30, 20, -24, 50);
  ctx.lineTo(-10, 50);
  ctx.lineTo(-10, -5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(22, -5);
  ctx.quadraticCurveTo(30, 20, 24, 50);
  ctx.lineTo(10, 50);
  ctx.lineTo(10, -5);
  ctx.closePath();
  ctx.fill();

  // 앞머리
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.quadraticCurveTo(0, -18, 18, -10);
  ctx.lineTo(18, -2);
  ctx.quadraticCurveTo(0, -8, -18, -2);
  ctx.closePath();
  ctx.fill();

  // 눈
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-7, -2, 2, 0, Math.PI * 2);
  ctx.arc(7, -2, 2, 0, Math.PI * 2);
  ctx.fill();

  // 입
  ctx.strokeStyle = "#222";
  ctx.beginPath();
  if (mood === "smirk") {
    ctx.moveTo(-4, 6);
    ctx.quadraticCurveTo(2, 10, 6, 6);
  } else if (mood === "happy") {
    ctx.arc(0, 6, 6, 0, Math.PI);
  } else {
    ctx.moveTo(-4, 6);
    ctx.lineTo(4, 6);
  }
  ctx.stroke();

  ctx.restore();
}

function drawMadeleine(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 드레스
  ctx.fillStyle = "#f5f5f5";
  ctx.beginPath();
  ctx.moveTo(-20, 30);
  ctx.lineTo(0, 100);
  ctx.lineTo(20, 30);
  ctx.closePath();
  ctx.fill();

  // 몸통
  ctx.fillStyle = "#eee";
  ctx.beginPath();
  ctx.roundRect(-14, 30, 28, 40, 8);
  ctx.fill();

  // 팔
  ctx.fillStyle = "#ddd";
  ctx.fillRect(-26, 38, 8, 30);
  ctx.fillRect(18, 38, 8, 30);

  // 머리
  ctx.fillStyle = "#ffe0cc";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 (금발 단발)
  ctx.fillStyle = "#f1c40f";
  ctx.beginPath();
  ctx.moveTo(-20, -2);
  ctx.quadraticCurveTo(-24, 12, -18, 26);
  ctx.lineTo(18, 26);
  ctx.quadraticCurveTo(24, 12, 20, -2);
  ctx.closePath();
  ctx.fill();

  // 눈 (졸린)
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-4, 2);
  ctx.moveTo(4, 2);
  ctx.lineTo(8, 2);
  ctx.stroke();

  // 입
  ctx.beginPath();
  ctx.moveTo(-3, 10);
  ctx.lineTo(3, 10);
  ctx.stroke();

  ctx.restore();
}

function drawOlivier(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 몸통 정장
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.roundRect(-20, 30, 40, 60, 10);
  ctx.fill();

  // 셔츠
  ctx.fillStyle = "#eee";
  ctx.fillRect(-6, 30, 12, 60);

  // 타이
  ctx.fillStyle = "#333";
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(-4, 50);
  ctx.lineTo(0, 70);
  ctx.lineTo(4, 50);
  ctx.closePath();
  ctx.fill();

  // 다리
  ctx.fillStyle = "#111";
  ctx.fillRect(-12, 90, 10, 30);
  ctx.fillRect(2, 90, 10, 30);

  // 팔
  ctx.fillStyle = "#222";
  ctx.fillRect(-28, 38, 8, 40);
  ctx.fillRect(20, 38, 8, 40);

  // 머리
  ctx.fillStyle = "#e0c8b0";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 + 수염
  ctx.fillStyle = "#333";
  ctx.beginPath();
  ctx.arc(0, -8, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, 8, 28, 12);

  // 눈
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(-6, -2, 2, 0, Math.PI * 2);
  ctx.arc(6, -2, 2, 0, Math.PI * 2);
  ctx.fill();

  // 입 (우울)
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(4, 8);
  ctx.stroke();

  ctx.restore();
}

function drawCamille(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 드레스
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.roundRect(-18, 30, 36, 60, 10);
  ctx.fill();

  // 다리
  ctx.fillStyle = "#222";
  ctx.fillRect(-12, 90, 10, 30);
  ctx.fillRect(2, 90, 10, 30);

  // 팔
  ctx.fillStyle = "#222";
  ctx.fillRect(-28, 38, 8, 40);
  ctx.fillRect(20, 38, 8, 40);

  // 머리
  ctx.fillStyle = "#e0c8b0";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 (흑발 단정)
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(0, -8, 20, Math.PI, Math.PI * 2);
  ctx.fill();

  // 눈 (날카롭게)
  ctx.strokeStyle = "#222";
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-4, -4);
  ctx.moveTo(10, -2);
  ctx.lineTo(4, -4);
  ctx.stroke();

  // 입
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(4, 8);
  ctx.stroke();

  ctx.restore();
}

function drawSophie(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 드레스
  ctx.fillStyle = "#f1c4d7";
  ctx.beginPath();
  ctx.roundRect(-18, 30, 36, 60, 10);
  ctx.fill();

  // 다리
  ctx.fillStyle = "#eee";
  ctx.fillRect(-12, 90, 10, 30);
  ctx.fillRect(2, 90, 10, 30);

  // 팔
  ctx.fillStyle = "#f0d0e0";
  ctx.fillRect(-28, 38, 8, 40);
  ctx.fillRect(20, 38, 8, 40);

  // 머리
  ctx.fillStyle = "#ffe0cc";
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락 (연한 금발 웨이브)
  ctx.fillStyle = "#f7d774";
  ctx.beginPath();
  ctx.arc(0, -8, 20, Math.PI, Math.PI * 2);
  ctx.fill();

  // 눈
  ctx.fillStyle = "#444";
  ctx.beginPath();
  ctx.arc(-6, -2, 2, 0, Math.PI * 2);
  ctx.arc(6, -2, 2, 0, Math.PI * 2);
  ctx.fill();

  // 입 (부드러운 미소)
  ctx.strokeStyle = "#666";
  ctx.beginPath();
  ctx.arc(0, 8, 4, 0, Math.PI);
  ctx.stroke();

  ctx.restore();
}

/* =========================================================
   UI 시스템 (대사, 선택지)
   ========================================================= */

function showDialogue(text) {
  dialogueBox.style.display = "block";
  dialogueBox.innerText = text;
}

function hideDialogue() {
  dialogueBox.style.display = "none";
}

function showChoices(list) {
  choicesBox.innerHTML = "";
  choicesBox.style.display = "flex";
  list.forEach(c => {
    const div = document.createElement("div");
    div.className = "choice";
    div.innerText = c.text;
    div.onclick = c.onSelect;
    choicesBox.appendChild(div);
  });
}

function hideChoices() {
  choicesBox.style.display = "none";
}

/* =========================================================
   배경 렌더링 함수들
   ========================================================= */

function drawMontmartre() {
  const g = ctx.createLinearGradient(0, 0, 0, H());
  g.addColorStop(0, "#8B9BA5");
  g.addColorStop(1, "#B5C5D3");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W(), H());

  // 나무
  for (let i = 0; i < 5; i++) {
    const x = W() * 0.1 + i * W() * 0.18;
    ctx.fillStyle = "#555";
    ctx.fillRect(x - 5, H() * 0.5, 10, H() * 0.3);
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.arc(x, H() * 0.45, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // 벤치
  ctx.fillStyle = "#666";
  ctx.fillRect(W() * 0.3, H() * 0.7, W() * 0.4, 12);
  ctx.fillRect(W() * 0.32, H() * 0.65, W() * 0.36, 8);

  // 사크레쾨르 실루엣
  ctx.fillStyle = "#777";
  ctx.beginPath();
  ctx.moveTo(W() * 0.75, H() * 0.4);
  ctx.lineTo(W() * 0.9, H() * 0.4);
  ctx.lineTo(W() * 0.9, H() * 0.6);
  ctx.lineTo(W() * 0.75, H() * 0.6);
  ctx.closePath();
  ctx.fill();
}

function drawApartment() {
  ctx.fillStyle = "#d8d2c8";
  ctx.fillRect(0, 0, W(), H());

  // 창문
  ctx.fillStyle = "#bcd";
  ctx.fillRect(W() * 0.6, H() * 0.15, W() * 0.25, H() * 0.25);
  ctx.strokeStyle = "#999";
  ctx.strokeRect(W() * 0.6, H() * 0.15, W() * 0.25, H() * 0.25);

  // 책장
  ctx.fillStyle = "#8b6f47";
  ctx.fillRect(W() * 0.05, H() * 0.2, W() * 0.25, H() * 0.6);

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#c0392b" : "#2980b9";
    ctx.fillRect(W() * 0.06, H() * (0.22 + i * 0.09), W() * 0.23, H() * 0.05);
  }

  // 책 더미
  ctx.fillStyle = "#999";
  ctx.fillRect(W() * 0.4, H() * 0.7, W() * 0.2, H() * 0.05);
  ctx.fillRect(W() * 0.42, H() * 0.65, W() * 0.18, H() * 0.05);
}

function drawMansionOutside() {
  ctx.fillStyle = "#777";
  ctx.fillRect(0, 0, W(), H());

  // 하늘
  const g = ctx.createLinearGradient(0, 0, 0, H());
  g.addColorStop(0, "#666");
  g.addColorStop(1, "#444");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W(), H());

  // 건물
  ctx.fillStyle = "#333";
  ctx.fillRect(W() * 0.2, H() * 0.2, W() * 0.6, H() * 0.6);

  // 문
  ctx.fillStyle = "#111";
  ctx.fillRect(W() * 0.45, H() * 0.45, W() * 0.1, H() * 0.25);

  // 담장
  ctx.fillStyle = "#444";
  ctx.fillRect(0, H() * 0.6, W(), H() * 0.1);
}

function drawMansionInside() {
  ctx.fillStyle = "#2c2c2c";
  ctx.fillRect(0, 0, W(), H());

  // 벽난로
  ctx.fillStyle = "#444";
  ctx.fillRect(W() * 0.35, H() * 0.5, W() * 0.3, H() * 0.25);
  ctx.fillStyle = "#222";
  ctx.fillRect(W() * 0.4, H() * 0.55, W() * 0.2, H() * 0.15);

  // 커튼
  ctx.fillStyle = "#551111";
  ctx.fillRect(0, 0, W() * 0.2, H());
  ctx.fillRect(W() * 0.8, 0, W() * 0.2, H());

  // 초상화
  ctx.fillStyle = "#555";
  ctx.fillRect(W() * 0.1, H() * 0.2, W() * 0.15, H() * 0.25);
  ctx.fillRect(W() * 0.75, H() * 0.2, W() * 0.15, H() * 0.25);
}

function drawCabaret() {
  ctx.fillStyle = "#300";
  ctx.fillRect(0, 0, W(), H());

  // 무대
  ctx.fillStyle = "#111";
  ctx.fillRect(W() * 0.2, H() * 0.55, W() * 0.6, H() * 0.2);

  // 커튼
  ctx.fillStyle = "#800";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W() * 0.2, H() * 0.55);
  ctx.lineTo(0, H());
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(W(), 0);
  ctx.lineTo(W() * 0.8, H() * 0.55);
  ctx.lineTo(W(), H());
  ctx.closePath();
  ctx.fill();

  // 스포트라이트
  const g = ctx.createRadialGradient(W() / 2, H() * 0.4, 10, W() / 2, H() * 0.4, W() * 0.3);
  g.addColorStop(0, "rgba(255,255,200,0.8)");
  g.addColorStop(1, "rgba(255,255,200,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W(), H());
}

function drawNightApartment() {
  ctx.fillStyle = "#1c1c1c";
  ctx.fillRect(0, 0, W(), H());

  // 책상
  ctx.fillStyle = "#444";
  ctx.fillRect(W() * 0.2, H() * 0.6, W() * 0.6, H() * 0.15);

  // 스탠드 조명
  const g = ctx.createRadialGradient(W() * 0.5, H() * 0.55, 10, W() * 0.5, H() * 0.55, W() * 0.4);
  g.addColorStop(0, "rgba(255,240,200,0.7)");
  g.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W(), H());

  // 메모지
  ctx.fillStyle = "#f5f5b5";
  ctx.fillRect(W() * 0.1, H() * 0.2, W() * 0.2, H() * 0.15);
  ctx.fillRect(W() * 0.7, H() * 0.25, W() * 0.2, H() * 0.15);
}

function drawBirthday() {
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(0, 0, W(), H());

  // 풍선
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#c0392b" : "#2980b9";
    ctx.beginPath();
    ctx.arc(W() * (0.2 + i * 0.1), H() * 0.2, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // 케이크
  ctx.fillStyle = "#eee";
  ctx.fillRect(W() * 0.4, H() * 0.65, W() * 0.2, H() * 0.05);
  ctx.fillStyle = "#ddd";
  ctx.fillRect(W() * 0.42, H() * 0.6, W() * 0.16, H() * 0.05);
  ctx.fillStyle = "#ccc";
  ctx.fillRect(W() * 0.44, H() * 0.55, W() * 0.12, H() * 0.05);
}

function drawSeine() {
  const g = ctx.createLinearGradient(0, 0, 0, H());
  g.addColorStop(0, "#222");
  g.addColorStop(1, "#000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W(), H());

  // 물
  ctx.fillStyle = "#111";
  ctx.fillRect(0, H() * 0.6, W(), H() * 0.4);

  // 반사
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.1})`;
    ctx.fillRect(Math.random() * W(), H() * (0.6 + Math.random() * 0.4), 30, 2);
  }

  // 보트
  ctx.fillStyle = "#654321";
  ctx.beginPath();
  ctx.moveTo(W() * 0.4, H() * 0.7);
  ctx.lineTo(W() * 0.6, H() * 0.7);
  ctx.lineTo(W() * 0.55, H() * 0.8);
  ctx.lineTo(W() * 0.45, H() * 0.8);
  ctx.closePath();
  ctx.fill();
}

function drawParkSpring() {
  ctx.fillStyle = "#cfe9c6";
  ctx.fillRect(0, 0, W(), H());

  // 나무
  for (let i = 0; i < 5; i++) {
    const x = W() * 0.1 + i * W() * 0.18;
    ctx.fillStyle = "#7b5a3c";
    ctx.fillRect(x - 5, H() * 0.5, 10, H() * 0.3);
    ctx.fillStyle = "#4caf50";
    ctx.beginPath();
    ctx.arc(x, H() * 0.45, 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // 벤치
  ctx.fillStyle = "#888";
  ctx.fillRect(W() * 0.3, H() * 0.7, W() * 0.4, 12);
  ctx.fillRect(W() * 0.32, H() * 0.65, W() * 0.36, 8);
}

/* =========================================================
   스토리 데이터 (대사 원문 그대로 유지)
   ========================================================= */

const scenes = [
  // 0. 몽마르뜨 공원
  {
    name: "몽마르뜨 공원",
    dialogues: [
      "줄리: (벤치에 앉아 \"실용 마술 교범\" 읽음)",
      "셀린느: (지나가며 물건을 떨어뜨림 - 스카프, 열쇠, 마술봉)",
      "줄리: \"잠깐, 이거 좀 적어줘요...\""
    ]
  },
  // 1. 줄리의 아파트
  {
    name: "줄리의 아파트",
    dialogues: [
      "줄리: \"나 쫓아다니는 자인줄 알았어\"",
      "셀린느: \"어디 쉴 데가 있어야겠네\"",
      "(타로카드 읽기 장면)"
    ]
  },
  // 2. 저택 앞
  {
    name: "저택 앞",
    dialogues: [
      "셀린느: \"그 집 주소가 어떻게 된다구?\"",
      "줄리: \"뽐므의 나딜가 7a\"",
      "(문고리 터치 시 안으로 들어감)"
    ]
  },
  // 3. 저택 내부 반복 장면
  {
    name: "저택 내부",
    dialogues: [
      "까미유: \"마들린, 베게 밑에 숨지 말라고 했잖아\"",
      "소피: \"이 일엔 참견 말아요, 올리비에\"",
      "올리비에: \"글쎄, 모르겠네요...\""
    ]
  },
  // 4. 카바레
  {
    name: "카바레 클럽",
    dialogues: [
      "셀린느: (무대 위에서) \"나는 문학소녀에요...\"",
      "(뒤에서 줄리가 구경함)"
    ]
  },
  // 5. 밤의 아파트
  {
    name: "밤의 아파트",
    dialogues: [
      "줄리: \"하나도 기억 안 나\"",
      "셀린느: \"좋아, 같이 가자구!\"",
      "(사탕 조합하기)"
    ]
  },
  // 6. 생일 파티
  {
    name: "마들린의 생일",
    dialogues: [
      "소피: \"생일 축하해, 마들린!\"",
      "까미유: (나딸리의 옷을 입고) \"이 옷이, 정말요?\"",
      "(긴장감 고조)"
    ]
  },
  // 7. 탈출
  {
    name: "탈출",
    dialogues: [
      "줄리: \"다시 못 돌아오면 어쩐다지?\"",
      "셀린느: \"다행히 우리 수중엔... 공룡 눈알과 토끼풀이 있어\"",
      "(보트 타기)"
    ]
  },
  // 8. 엔딩 공원
  {
    name: "엔딩 공원",
    dialogues: [
      "(역전된 상황)",
      "셀린느: (벤치에 앉아 졸고 있음)",
      "줄리: (지나가며 책을 떨어뜨림 - \"이상한 나라의 앨리스\")"
    ]
  }
];

/* =========================================================
   미니게임 시스템
   ========================================================= */

let miniGame = null;

/* ---------- 1. 물건 줍기 ---------- */

function startPickupGame() {
  miniGame = {
    type: "pickup",
    items: [
      { name: "scarf", x: W() * 0.3, y: H() * 0.7, r: 20, collected: false },
      { name: "key", x: W() * 0.5, y: H() * 0.75, r: 16, collected: false },
      { name: "wand", x: W() * 0.7, y: H() * 0.7, r: 18, collected: false }
    ]
  };
  hideDialogue();
}

function updatePickupGame() {
  miniGame.items.forEach(it => {
    if (!it.collected && justTapped) {
      const d = Math.hypot(tapPos.x - it.x, tapPos.y - it.y);
      if (d < it.r + 20) {
        it.collected = true;
        gameState.inventory.push(it.name);
      }
    }
  });

  if (miniGame.items.every(i => i.collected)) {
    miniGame = null;
    gameState.subState = "dialogue";
    showDialogue(scenes[0].dialogues[gameState.dialogueIndex]);
  }
}

function drawPickupGame() {
  miniGame.items.forEach(it => {
    if (it.collected) return;
    if (it.name === "scarf") {
      ctx.fillStyle = "#c0392b";
      ctx.beginPath();
      ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (it.name === "key") {
      ctx.fillStyle = "#f1c40f";
      ctx.beginPath();
      ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(it.x + 10, it.y - 2, 12, 4);
    }
    if (it.name === "wand") {
      ctx.fillStyle = "#eee";
      ctx.fillRect(it.x - 2, it.y - 20, 4, 40);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(it.x, it.y - 22, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/* ---------- 2. 달리기 미니게임 ---------- */

function startChaseGame() {
  miniGame = {
    type: "chase",
    playerX: W() / 2,
    targetX: W() / 2,
    obstacles: Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * W(),
      y: -i * 200,
      r: 20
    })),
    progress: 0
  };
  hideDialogue();
}

function updateChaseGame(dt) {
  if (dragging) {
    miniGame.playerX = clamp(dragPos.x, 40, W() - 40);
  }

  miniGame.obstacles.forEach(o => {
    o.y += dt * 0.25;
    if (o.y > H() + 50) {
      o.y = -Math.random() * 200;
      o.x = Math.random() * W();
    }

    const d = Math.hypot(o.x - miniGame.playerX, o.y - H() * 0.8);
    if (d < o.r + 20) {
      miniGame.progress = Math.max(0, miniGame.progress - 0.1);
    }
  });

  miniGame.progress += dt * 0.0002;
  if (miniGame.progress >= 1) {
    miniGame = null;
    gameState.subState = "dialogue";
    showDialogue(scenes[0].dialogues[gameState.dialogueIndex]);
  }
}

function drawChaseGame() {
  // 배경 도로
  ctx.fillStyle = "#666";
  ctx.fillRect(0, 0, W(), H());

  // 장애물
  miniGame.obstacles.forEach(o => {
    ctx.fillStyle = "#333";
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 플레이어 (줄리)
  drawJuliette(miniGame.playerX, H() * 0.8, 0.8, "early", "focused");

  // 셀린느 (앞쪽)
  drawCeline(W() / 2, H() * 0.3, 0.8, "early", "smirk");

  // 진행 바
  ctx.fillStyle = "#fff";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6, 6);
  ctx.fillStyle = "#000";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6 * miniGame.progress, 6);
}

/* ---------- 3. 타로 카드 ---------- */

function startTarotGame() {
  miniGame = {
    type: "tarot",
    cards: [
      { name: "매달린 사람", flipped: false },
      { name: "전차", flipped: false },
      { name: "은둔자", flipped: false },
      { name: "태양", flipped: false },
      { name: "죽음", flipped: false }
    ]
  };
  hideDialogue();
}

function updateTarotGame() {
  if (justTapped) {
    miniGame.cards.forEach((c, i) => {
      const cx = W() * (0.2 + i * 0.15);
      const cy = H() * 0.6;
      if (tapPos.x > cx - 40 && tapPos.x < cx + 40 &&
          tapPos.y > cy - 60 && tapPos.y < cy + 60 &&
          !c.flipped) {
        c.flipped = true;
      }
    });
  }

  if (miniGame.cards.every(c => c.flipped)) {
    miniGame = null;
    gameState.subState = "dialogue";
    showDialogue(scenes[1].dialogues[gameState.dialogueIndex]);
  }
}

function drawTarotGame() {
  miniGame.cards.forEach((c, i) => {
    const x = W() * (0.2 + i * 0.15);
    const y = H() * 0.6;

    ctx.fillStyle = "#222";
    ctx.fillRect(x - 40, y - 60, 80, 120);

    if (c.flipped) {
      ctx.fillStyle = "#fff";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(c.name, x, y);
    } else {
      ctx.fillStyle = "#555";
      ctx.fillRect(x - 35, y - 55, 70, 110);
    }
  });
}

/* ---------- 4. 사탕 퍼즐 ---------- */

function startCandyPuzzle() {
  miniGame = {
    type: "candy",
    candies: [
      { color: "pink", size: 40, x: W() * 0.2, y: H() * 0.6 },
      { color: "purple", size: 35, x: W() * 0.35, y: H() * 0.6 },
      { color: "violet", size: 30, x: W() * 0.5, y: H() * 0.6 },
      { color: "red", size: 25, x: W() * 0.65, y: H() * 0.6 }
    ],
    slots: [
      { x: W() * 0.3, y: H() * 0.8 },
      { x: W() * 0.4, y: H() * 0.8 },
      { x: W() * 0.5, y: H() * 0.8 },
      { x: W() * 0.6, y: H() * 0.8 }
    ],
    dragging: null
  };
  hideDialogue();
}

function updateCandyPuzzle() {
  if (dragging && miniGame.dragging) {
    miniGame.dragging.x = dragPos.x;
    miniGame.dragging.y = dragPos.y;
  }

  if (justTapped) {
    miniGame.candies.forEach(c => {
      const d = Math.hypot(tapPos.x - c.x, tapPos.y - c.y);
      if (d < c.size / 2 + 10) {
        miniGame.dragging = c;
      }
    });
  }

  if (!dragging && miniGame.dragging) {
    // 드롭
    miniGame.slots.forEach((s, i) => {
      const d = Math.hypot(miniGame.dragging.x - s.x, miniGame.dragging.y - s.y);
      if (d < 40) {
        miniGame.dragging.x = s.x;
        miniGame.dragging.y = s.y;
      }
    });
    miniGame.dragging = null;

    // 체크
    const sorted = [...miniGame.candies].sort((a, b) => b.size - a.size);
    let correct = true;
    sorted.forEach((c, i) => {
      if (Math.abs(c.x - miniGame.slots[i].x) > 10) correct = false;
    });

    if (correct) {
      miniGame = null;
      gameState.subState = "dialogue";
      showDialogue(scenes[5].dialogues[gameState.dialogueIndex]);
    }
  }
}

function drawCandyPuzzle() {
  // 슬롯
  miniGame.slots.forEach(s => {
    ctx.strokeStyle = "#aaa";
    ctx.beginPath();
    ctx.arc(s.x, s.y, 22, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 사탕
  miniGame.candies.forEach(c => {
    let col = "#fff";
    if (c.color === "pink") col = "#f78fb3";
    if (c.color === "purple") col = "#9b59b6";
    if (c.color === "violet") col = "#8e44ad";
    if (c.color === "red") col = "#c0392b";

    const g = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, c.size);
    g.addColorStop(0, "#fff");
    g.addColorStop(1, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.size / 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* ---------- 5. 생일 파티 실시간 선택 ---------- */

function startBirthdayGame() {
  miniGame = {
    type: "birthday",
    poisonX: W() * 0.7,
    poisonY: H() * 0.7,
    madeleineX: W() * 0.5,
    madeleineY: H() * 0.6,
    timer: 0,
    result: null
  };
  hideDialogue();
}

function updateBirthdayGame(dt) {
  miniGame.timer += dt;

  if (justTapped) {
    // 독약 치우기
    const d = Math.hypot(tapPos.x - miniGame.poisonX, tapPos.y - miniGame.poisonY);
    if (d < 40) {
      miniGame.result = "saved";
    }

    // 마들린 보호
    const d2 = Math.hypot(tapPos.x - miniGame.madeleineX, tapPos.y - miniGame.madeleineY);
    if (d2 < 40) {
      miniGame.result = "partial";
    }
  }

  if (miniGame.timer > 5000 && !miniGame.result) {
    miniGame.result = "fail";
  }

  if (miniGame.result) {
    miniGame = null;
    gameState.subState = "dialogue";
    showDialogue(scenes[6].dialogues[gameState.dialogueIndex]);
  }
}

function drawBirthdayGame() {
  // 독약 병
  ctx.fillStyle = "#8e44ad";
  ctx.beginPath();
  ctx.arc(miniGame.poisonX, miniGame.poisonY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "10px sans-serif";
  ctx.fillText("날 마셔", miniGame.poisonX - 14, miniGame.poisonY + 4);

  // 마들린
  drawMadeleine(miniGame.madeleineX, miniGame.madeleineY, 0.9);

  // 타이머 바
  ctx.fillStyle = "#fff";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6, 6);
  ctx.fillStyle = "#000";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6 * (miniGame.timer / 5000), 6);
}

/* ---------- 6. 보트 조종 ---------- */

function startBoatGame() {
  miniGame = {
    type: "boat",
    boatX: W() / 2,
    obstacles: Array.from({ length: 6 }, () => ({
      x: Math.random() * W(),
      y: -Math.random() * H(),
      r: 20
    })),
    progress: 0
  };
  hideDialogue();
}

function updateBoatGame(dt) {
  if (dragging) {
    miniGame.boatX = clamp(dragPos.x, 40, W() - 40);
  }

  miniGame.obstacles.forEach(o => {
    o.y += dt * 0.15;
    if (o.y > H() + 50) {
      o.y = -Math.random() * 200;
      o.x = Math.random() * W();
    }
    const d = Math.hypot(o.x - miniGame.boatX, o.y - H() * 0.7);
    if (d < o.r + 20) {
      miniGame.progress = Math.max(0, miniGame.progress - 0.1);
    }
  });

  miniGame.progress += dt * 0.00015;
  if (miniGame.progress >= 1) {
    miniGame = null;
    gameState.subState = "dialogue";
    showDialogue(scenes[7].dialogues[gameState.dialogueIndex]);
  }
}

function drawBoatGame() {
  drawSeine();

  // 장애물
  miniGame.obstacles.forEach(o => {
    ctx.fillStyle = "#555";
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // 보트
  ctx.fillStyle = "#654321";
  ctx.beginPath();
  ctx.moveTo(miniGame.boatX - 30, H() * 0.7);
  ctx.lineTo(miniGame.boatX + 30, H() * 0.7);
  ctx.lineTo(miniGame.boatX + 20, H() * 0.8);
  ctx.lineTo(miniGame.boatX - 20, H() * 0.8);
  ctx.closePath();
  ctx.fill();

  // 진행 바
  ctx.fillStyle = "#fff";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6, 6);
  ctx.fillStyle = "#000";
  ctx.fillRect(W() * 0.2, 20, W() * 0.6 * miniGame.progress, 6);
}

/* =========================================================
   장면 렌더링
   ========================================================= */

function drawScene() {
  switch (gameState.scene) {
    case 0:
      drawMontmartre();
      drawJuliette(W() * 0.4, H() * 0.65, 0.9, "early", "shy");
      drawCeline(W() * 0.7, H() * 0.65, 0.9, "early", "smirk");
      break;
    case 1:
      drawApartment();
      drawJuliette(W() * 0.35, H() * 0.65, 0.9, "early", "neutral");
      drawCeline(W() * 0.65, H() * 0.65, 0.9, "early", "happy");
      break;
    case 2:
      drawMansionOutside();
      drawJuliette(W() * 0.4, H() * 0.7, 0.9, "mid", "neutral");
      drawCeline(W() * 0.6, H() * 0.7, 0.9, "mid", "smirk");
      break;
    case 3:
      drawMansionInside();
      drawCamille(W() * 0.25, H() * 0.65, 0.9);
      drawSophie(W() * 0.5, H() * 0.65, 0.9);
      drawOlivier(W() * 0.75, H() * 0.65, 0.9);
      drawMadeleine(W() * 0.5, H() * 0.45, 0.9);
      break;
    case 4:
      drawCabaret();
      drawCeline(W() * 0.5, H() * 0.6, 1.0, "magician", "happy");
      drawJuliette(W() * 0.8, H() * 0.7, 0.7, "mid", "shy");
      break;
    case 5:
      drawNightApartment();
      drawJuliette(W() * 0.4, H() * 0.65, 0.9, "late", "neutral");
      drawCeline(W() * 0.65, H() * 0.65, 0.9, "mid", "smirk");
      break;
    case 6:
      drawBirthday();
      drawMadeleine(W() * 0.5, H() * 0.6, 0.9);
      drawCamille(W() * 0.3, H() * 0.7, 0.9);
      drawSophie(W() * 0.7, H() * 0.7, 0.9);
      break;
    case 7:
      drawSeine();
      drawJuliette(W() * 0.45, H() * 0.7, 0.8, "late", "neutral");
      drawCeline(W() * 0.55, H() * 0.7, 0.8, "mid", "happy");
      break;
    case 8:
      drawParkSpring();
      drawCeline(W() * 0.45, H() * 0.65, 0.9, "early", "neutral");
      drawJuliette(W() * 0.65, H() * 0.65, 0.9, "late", "happy");
      break;
  }
}

/* =========================================================
   대사 진행 시스템
   ========================================================= */

function nextDialogue() {
  const scene = scenes[gameState.scene];

  gameState.dialogueIndex++;
  if (gameState.dialogueIndex >= scene.dialogues.length) {
    gameState.dialogueIndex = 0;
    advanceScene();
  } else {
    showDialogue(scene.dialogues[gameState.dialogueIndex]);
  }
}

function advanceScene() {
  switch (gameState.scene) {
    case 0:
      // 몽마르뜨 → 물건 줍기 → 달리기
      if (!gameState.flags.pickupDone) {
        gameState.flags.pickupDone = true;
        startPickupGame();
      } else if (!gameState.flags.chaseDone) {
        gameState.flags.chaseDone = true;
        startChaseGame();
      } else {
        gameState.scene++;
        showDialogue(scenes[1].dialogues[0]);
      }
      break;

    case 1:
      // 아파트 → 타로
      if (!gameState.flags.tarotDone) {
        gameState.flags.tarotDone = true;
        startTarotGame();
      } else {
        gameState.scene++;
        showDialogue(scenes[2].dialogues[0]);
      }
      break;

    case 2:
      gameState.scene++;
      showDialogue(scenes[3].dialogues[0]);
      break;

    case 3:
      gameState.scene++;
      showDialogue(scenes[4].dialogues[0]);
      break;

    case 4:
      gameState.scene++;
      showDialogue(scenes[5].dialogues[0]);
      break;

    case 5:
      // 밤 아파트 → 사탕 퍼즐
      if (!gameState.flags.candyDone) {
        gameState.flags.candyDone = true;
        startCandyPuzzle();
      } else {
        gameState.scene++;
        showDialogue(scenes[6].dialogues[0]);
      }
      break;

    case 6:
      // 생일 파티 → 실시간
      if (!gameState.flags.birthdayDone) {
        gameState.flags.birthdayDone = true;
        startBirthdayGame();
      } else {
        gameState.scene++;
        showDialogue(scenes[7].dialogues[0]);
      }
      break;

    case 7:
      // 탈출 → 보트
      if (!gameState.flags.boatDone) {
        gameState.flags.boatDone = true;
        startBoatGame();
      } else {
        gameState.scene++;
        showDialogue(scenes[8].dialogues[0]);
      }
      break;

    case 8:
      showDialogue("THE END");
      break;
  }
}

/* =========================================================
   메인 루프
   ========================================================= */

function loop(time) {
  const dt = time - lastTime;
  lastTime = time;
  justTapped = false;

  ctx.clearRect(0, 0, W(), H());

  drawScene();

  if (miniGame) {
    if (miniGame.type === "pickup") {
      updatePickupGame();
      drawPickupGame();
    }
    if (miniGame.type === "chase") {
      updateChaseGame(dt);
      drawChaseGame();
    }
    if (miniGame.type === "tarot") {
      updateTarotGame();
      drawTarotGame();
    }
    if (miniGame.type === "candy") {
      updateCandyPuzzle();
      drawCandyPuzzle();
    }
    if (miniGame.type === "birthday") {
      updateBirthdayGame(dt);
      drawBirthdayGame();
    }
    if (miniGame.type === "boat") {
      updateBoatGame(dt);
      drawBoatGame();
    }
  }

  requestAnimationFrame(loop);
}

/* =========================================================
   초기화
   ========================================================= */

showDialogue(scenes[0].dialogues[0]);

dialogueBox.addEventListener("click", () => {
  if (miniGame) return;
  nextDialogue();
});

requestAnimationFrame(loop);
