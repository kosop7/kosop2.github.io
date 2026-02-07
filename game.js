// 셀린느와 줄리 배타러 가다 - 캔버스 게임
// 주의: 이 코드는 하나의 파일로 모든 기능을 포함합니다.

(function() {
    'use strict';
    
    // 전역 변수
    const Game = {
        canvas: null,
        ctx: null,
        width: 0,
        height: 0,
        currentChapter: 0,
        gameState: 'menu',
        inventory: [],
        memories: [],
        characterPositions: {},
        dialogueIndex: 0,
        isAnimating: false,
        touchStartX: 0,
        touchStartY: 0,
        lastRenderTime: 0,
        frames: 0,
        fps: 0,
        debugMode: true
    };
    
    // 챕터 데이터
    const Chapters = [
        {
            id: 1,
            title: "CHAPTER 1: 마법의 만남",
            background: "park",
            time: "09:00 AM",
            characters: ["julie", "celine"],
            dialogues: [
                { speaker: "줄리", text: "(벤치에 앉아 '실용 마술 교범' 읽음)", expression: "reading" },
                { speaker: "셀린느", text: "(지나가며 물건을 떨어뜨림 - 스카프, 열쇠, 마술봉)", expression: "running" },
                { speaker: "줄리", text: "잠깐, 이거 좀 적어줘요...", expression: "surprised" }
            ],
            interactions: [
                { type: "pickup", items: ["red_scarf", "old_key", "magic_wand"] },
                { type: "chase", character: "celine" },
                { type: "puzzle", puzzle: "path_following" }
            ]
        },
        {
            id: 2,
            title: "CHAPTER 2: 친구가 되다",
            background: "apartment",
            time: "02:00 PM",
            characters: ["julie", "celine"],
            dialogues: [
                { speaker: "줄리", text: "나 쫓아다니는 자인줄 알았어", expression: "shy" },
                { speaker: "셀린느", text: "어디 쉴 데가 있어야겠네", expression: "smiling" }
            ],
            interactions: [
                { type: "tarot", cards: 5 },
                { type: "dialogue", choices: ["과거 이야기 듣기", "타로 카드 더 보기", "집 보여주기"] },
                { type: "inventory" }
            ]
        },
        {
            id: 3,
            title: "CHAPTER 3: 저택의 비밀",
            background: "mansion",
            time: "04:30 PM",
            characters: ["julie", "celine"],
            dialogues: [
                { speaker: "셀린느", text: "그 집 주소가 어떻게 된다구?", expression: "curious" },
                { speaker: "줄리", text: "뽐므의 나딜가 7a", expression: "serious" }
            ],
            interactions: [
                { type: "explore", rooms: ["study", "living_room", "nursery"] },
                { type: "memory_loss" },
                { type: "candy_find" }
            ]
        }
    ];
    
    // 캐릭터 데이터
    const Characters = {
        julie: {
            name: "줄리",
            height: 164,
            hair: { color: "#FF8C00", style: "curly_short" },
            glasses: { color: "#DAA520", shape: "round" },
            expressions: {
                normal: { eyes: "normal", mouth: "neutral" },
                reading: { eyes: "focused", mouth: "neutral" },
                surprised: { eyes: "wide", mouth: "small_o" },
                shy: { eyes: "down", mouth: "small_smile" },
                serious: { eyes: "narrow", mouth: "straight" }
            },
            outfits: {
                chapter1: { coat: "#F5DEB3", scarf: "#8B4513", pants: "#556B2F" },
                chapter2: { shirt: "#708090", jeans: "#191970", accessories: ["book"] },
                chapter3: { blouse: "#FFFFFF", skirt: "#4B0082" }
            }
        },
        celine: {
            name: "셀린느",
            height: 168,
            hair: { color: "#000000", style: "straight_long" },
            expressions: {
                normal: { eyes: "confident", mouth: "slight_smile" },
                running: { eyes: "determined", mouth: "open" },
                smiling: { eyes: "happy", mouth: "wide_smile" },
                curious: { eyes: "interested", mouth: "curious" },
                serious: { eyes: "intense", mouth: "determined" }
            },
            outfits: {
                chapter1: { coat: "#8B0000", stockings: "#000000", hat: "#8B0000" },
                chapter2: { top: "#000000", skirt: "patterned", accessories: ["tarot"] },
                chapter3: { magician: { hat: "#000000", cloak: "#000000", dress: "sparkle" } }
            }
        },
        madeleine: {
            name: "마들린",
            height: 140,
            hair: { color: "#FFD700", style: "short_bob" },
            dress: { color: "#FFFFFF", style: "victorian" },
            expressions: {
                normal: { eyes: "sleepy", mouth: "neutral" },
                sleepy: { eyes: "half_closed", mouth: "neutral" }
            }
        }
    };
    
    // 배경 데이터
    const Backgrounds = {
        park: {
            elements: [
                { type: "path", color: "#8B7355", width: 300, height: 100 },
                { type: "bench", color: "#8B4513", x: 150, y: 300 },
                { type: "tree", color: "#2F4F4F", x: 50, y: 100 },
                { type: "tree", color: "#2F4F4F", x: 400, y: 120 },
                { type: "sky", gradient: ["#8B9BA5", "#B5C5D3"] },
                { type: "building", color: "#696969", x: 300, y: 50 }
            ]
        },
        apartment: {
            elements: [
                { type: "bookshelf", color: "#8B4513", x: 50, y: 100 },
                { type: "desk", color: "#D2691E", x: 200, y: 300 },
                { type: "window", color: "#87CEEB", x: 100, y: 150 },
                { type: "poster", color: "#8B0000", x: 350, y: 120 },
                { type: "room", color: "#F5F5DC" }
            ]
        },
        mansion: {
            elements: [
                { type: "gate", color: "#2F4F4F", x: 150, y: 200 },
                { type: "wall", color: "#696969", x: 0, y: 100 },
                { type: "window", color: "#1C1C1C", x: 200, y: 150 },
                { type: "vines", color: "#006400", x: 100, y: 180 },
                { type: "sky", gradient: ["#363636", "#696969"] }
            ]
        }
    };
    
    // 초기화 함수
    function init() {
        Game.canvas = document.getElementById('game-canvas');
        Game.ctx = Game.canvas.getContext('2d');
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('orientationchange', resizeCanvas);
        
        setupEventListeners();
        setupMainMenu();
        
        // 디버그 정보 표시
        if (Game.debugMode) {
            setInterval(updateFPS, 1000);
        }
        
        // 게임 루프 시작
        requestAnimationFrame(gameLoop);
    }
    
    function resizeCanvas() {
        Game.width = Game.canvas.width = window.innerWidth;
        Game.height = Game.canvas.height = window.innerHeight;
        
        // 캔버스 해상도 조정
        const dpr = window.devicePixelRatio || 1;
        Game.canvas.style.width = Game.width + 'px';
        Game.canvas.style.height = Game.height + 'px';
        Game.canvas.width = Game.width * dpr;
        Game.canvas.height = Game.height * dpr;
        Game.ctx.scale(dpr, dpr);
        
        // UI 요소 위치 조정
        adjustUIPositions();
    }
    
    function adjustUIPositions() {
        const dialogueBox = document.getElementById('dialogue-box');
        if (dialogueBox) {
            dialogueBox.style.bottom = '20px';
            dialogueBox.style.left = '5%';
            dialogueBox.style.width = '90%';
        }
    }
    
    function setupEventListeners() {
        // 캔버스 터치 이벤트
        Game.canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        Game.canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
        Game.canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
        
        // 마우스 이벤트 (데스크톱 지원)
        Game.canvas.addEventListener('mousedown', handleMouseDown);
        Game.canvas.addEventListener('mousemove', handleMouseMove);
        Game.canvas.addEventListener('mouseup', handleMouseUp);
        Game.canvas.addEventListener('click', handleClick);
        
        // 메뉴 버튼
        document.getElementById('start-game').addEventListener('click', startNewGame);
        document.getElementById('continue-game').addEventListener('click', continueGame);
    }
    
    function setupMainMenu() {
        Game.gameState = 'menu';
        showMainMenu();
    }
    
    function showMainMenu() {
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('loading-screen').classList.add('hidden');
        
        // 메뉴 애니메이션
        const title = document.querySelector('#main-menu h1');
        title.style.animation = 'fadeIn 2s';
        
        const buttons = document.querySelectorAll('.menu-btn');
        buttons.forEach((btn, index) => {
            btn.style.animation = `fadeIn 0.5s ${index * 0.2}s forwards`;
            btn.style.opacity = '0';
        });
    }
    
    function startNewGame() {
        Game.currentChapter = 0;
        Game.inventory = [];
        Game.memories = [];
        Game.dialogueIndex = 0;
        
        hideMainMenu();
        showLoadingScreen();
        
        // 짧은 로딩 시뮬레이션
        setTimeout(() => {
            hideLoadingScreen();
            startChapter(0);
        }, 1500);
    }
    
    function continueGame() {
        // 저장된 게임 불러오기 (간단한 구현)
        const savedChapter = localStorage.getItem('celineJulie_chapter') || 0;
        Game.currentChapter = parseInt(savedChapter);
        
        hideMainMenu();
        showLoadingScreen();
        
        setTimeout(() => {
            hideLoadingScreen();
            startChapter(Game.currentChapter);
        }, 1000);
    }
    
    function hideMainMenu() {
        document.getElementById('main-menu').classList.add('hidden');
    }
    
    function showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const progressBar = document.querySelector('.loading-progress');
        
        loadingScreen.classList.remove('hidden');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress > 100) progress = 100;
            progressBar.style.width = progress + '%';
            
            if (progress >= 100) {
                clearInterval(interval);
            }
        }, 100);
    }
    
    function hideLoadingScreen() {
        document.getElementById('loading-screen').classList.add('hidden');
    }
    
    function startChapter(chapterIndex) {
        Game.currentChapter = chapterIndex;
        Game.dialogueIndex = 0;
        Game.gameState = 'playing';
        
        showChapterTitle();
        showDialogueBox();
        showNextDialogue();
        
        // 초기 캐릭터 위치 설정
        setInitialCharacterPositions();
        
        // 배경 렌더링
        renderBackground();
        
        // 캐릭터 렌더링
        renderCharacters();
        
        // 인벤토리 업데이트
        updateInventory();
    }
    
    function showChapterTitle() {
        const chapter = Chapters[Game.currentChapter];
        const titleElement = document.getElementById('chapter-title');
        
        titleElement.textContent = chapter.title;
        titleElement.classList.remove('hidden');
        titleElement.style.opacity = '1';
        
        // 3초 후 페이드 아웃
        setTimeout(() => {
            titleElement.style.opacity = '0';
            setTimeout(() => {
                titleElement.classList.add('hidden');
            }, 1000);
        }, 3000);
    }
    
    function showDialogueBox() {
        const dialogueBox = document.getElementById('dialogue-box');
        dialogueBox.classList.remove('hidden');
        dialogueBox.classList.add('active');
    }
    
    function hideDialogueBox() {
        const dialogueBox = document.getElementById('dialogue-box');
        dialogueBox.classList.remove('active');
        setTimeout(() => {
            dialogueBox.classList.add('hidden');
        }, 500);
    }
    
    function showNextDialogue() {
        const chapter = Chapters[Game.currentChapter];
        
        if (Game.dialogueIndex < chapter.dialogues.length) {
            const dialogue = chapter.dialogues[Game.dialogueIndex];
            
            document.getElementById('speaker-name').textContent = dialogue.speaker;
            document.getElementById('dialogue-text').textContent = dialogue.text;
            
            // 캐릭터 표정 업데이트
            updateCharacterExpression(dialogue.speaker, dialogue.expression);
            
            Game.dialogueIndex++;
            
            // 다음 대사 표시 힌트
            showInteractionHint('터치하여 다음 대사');
        } else {
            // 대사가 끝나면 상호작용으로 이동
            setupChapterInteractions();
        }
    }
    
    function setupChapterInteractions() {
        const chapter = Chapters[Game.currentChapter];
        const interactions = chapter.interactions;
        
        // 첫 번째 상호작용 설정
        if (interactions.length > 0) {
            setupInteraction(interactions[0]);
        }
    }
    
    function setupInteraction(interaction) {
        switch (interaction.type) {
            case 'pickup':
                setupPickupInteraction(interaction.items);
                break;
            case 'dialogue':
                setupDialogueChoices(interaction.choices);
                break;
            case 'explore':
                setupExploration(interaction.rooms);
                break;
            // 다른 상호작용 타입들...
        }
    }
    
    function setupPickupInteraction(items) {
        showInteractionHint('떨어진 물건을 터치하여 줍기');
        
        // 아이템 위치 설정 및 렌더링
        Game.currentInteraction = {
            type: 'pickup',
            items: items,
            collected: []
        };
        
        // 캔버스에 아이템 렌더링
        renderPickupItems(items);
    }
    
    function setupDialogueChoices(choices) {
        const container = document.getElementById('choices-container');
        container.innerHTML = '';
        container.classList.remove('hidden');
        
        choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.textContent = choice;
            button.addEventListener('click', () => handleChoiceSelection(index));
            container.appendChild(button);
        });
    }
    
    function handleChoiceSelection(choiceIndex) {
        const container = document.getElementById('choices-container');
        container.classList.add('hidden');
        
        // 선택에 따른 결과 처리
        handleChoiceResult(choiceIndex);
    }
    
    function handleChoiceResult(choiceIndex) {
        // 선택 결과에 따른 게임 진행
        const chapter = Chapters[Game.currentChapter];
        
        switch (choiceIndex) {
            case 0:
                // 과거 이야기 듣기
                showAdditionalDialogue("셀린느: 나는 항상 마술에 관심이 많았어...");
                break;
            case 1:
                // 타로 카드 더 보기
                showTarotCards();
                break;
            case 2:
                // 집 보여주기
                advanceToNextChapter();
                break;
        }
    }
    
    function showAdditionalDialogue(text) {
        const speaker = text.split(':')[0];
        const dialogueText = text.split(':')[1].trim();
        
        document.getElementById('speaker-name').textContent = speaker;
        document.getElementById('dialogue-text').textContent = dialogueText;
        
        // 잠시 후 원래 흐름으로 복귀
        setTimeout(() => {
            advanceToNextChapter();
        }, 3000);
    }
    
    function advanceToNextChapter() {
        Game.currentChapter++;
        
        if (Game.currentChapter < Chapters.length) {
            startChapter(Game.currentChapter);
            
            // 게임 진행 저장
            localStorage.setItem('celineJulie_chapter', Game.currentChapter);
        } else {
            // 게임 완료
            showGameComplete();
        }
    }
    
    function showGameComplete() {
        Game.gameState = 'completed';
        
        const dialogueBox = document.getElementById('dialogue-box');
        dialogueBox.classList.remove('hidden');
        dialogueBox.classList.add('active');
        
        document.getElementById('speaker-name').textContent = "게임 완료";
        document.getElementById('dialogue-text').textContent = "모든 챕터를 완료했습니다! 메인 메뉴로 돌아갑니다.";
        
        setTimeout(() => {
            setupMainMenu();
        }, 3000);
    }
    
    function showInteractionHint(text) {
        const hint = document.getElementById('interaction-hint');
        hint.textContent = text;
        hint.classList.remove('hidden');
        
        setTimeout(() => {
            hint.classList.add('hidden');
        }, 3000);
    }
    
    function setInitialCharacterPositions() {
        const chapter = Chapters[Game.currentChapter];
        
        chapter.characters.forEach((charName, index) => {
            Game.characterPositions[charName] = {
                x: 100 + index * 200,
                y: 400,
                scale: 1,
                facing: 'right'
            };
        });
    }
    
    function updateCharacterExpression(characterName, expression) {
        // 캐릭터 표정 업데이트 로직
        const charKey = characterName === '줄리' ? 'julie' : 
                       characterName === '셀린느' ? 'celine' : 'madeleine';
        
        if (Characters[charKey]) {
            Characters[charKey].currentExpression = expression;
        }
    }
    
    function updateInventory() {
        const inventoryElement = document.getElementById('inventory');
        
        if (Game.inventory.length > 0) {
            inventoryElement.classList.remove('hidden');
            inventoryElement.innerHTML = '<div style="margin-bottom:5px;font-size:0.9rem;">인벤토리</div>';
            
            Game.inventory.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'inventory-item';
                itemDiv.title = item;
                inventoryElement.appendChild(itemDiv);
            });
        } else {
            inventoryElement.classList.add('hidden');
        }
    }
    
    // 렌더링 함수들
    function renderBackground() {
        const ctx = Game.ctx;
        const chapter = Chapters[Game.currentChapter];
        const bg = Backgrounds[chapter.background];
        
        ctx.clearRect(0, 0, Game.width, Game.height);
        
        // 배경 그리기
        bg.elements.forEach(element => {
            switch (element.type) {
                case 'sky':
                    drawSky(element);
                    break;
                case 'path':
                    drawPath(element);
                    break;
                case 'bench':
                    drawBench(element);
                    break;
                case 'tree':
                    drawTree(element);
                    break;
                case 'bookshelf':
                    drawBookshelf(element);
                    break;
                case 'window':
                    drawWindow(element);
                    break;
                case 'gate':
                    drawGate(element);
                    break;
                case 'wall':
                    drawWall(element);
                    break;
            }
        });
    }
    
    function drawSky(element) {
        const ctx = Game.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, Game.height);
        
        element.gradient.forEach((color, index) => {
            gradient.addColorStop(index / (element.gradient.length - 1), color);
        });
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, Game.width, Game.height);
    }
    
    function drawPath(element) {
        const ctx = Game.ctx;
        const centerX = Game.width / 2;
        
        ctx.fillStyle = element.color;
        ctx.beginPath();
        ctx.ellipse(centerX, Game.height - 50, element.width, element.height, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    function drawBench(element) {
        const ctx = Game.ctx;
        
        // 벤치 그리기
        ctx.fillStyle = element.color;
        
        // 벤치 등받이
        ctx.fillRect(element.x, element.y, 120, 10);
        
        // 벤치 좌석
        ctx.fillRect(element.x, element.y + 10, 120, 15);
        
        // 벤치 다리
        ctx.fillRect(element.x, element.y + 25, 10, 40);
        ctx.fillRect(element.x + 110, element.y + 25, 10, 40);
    }
    
    function drawTree(element) {
        const ctx = Game.ctx;
        
        // 나무 줄기
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(element.x, element.y, 30, 100);
        
        // 나무 잎
        ctx.fillStyle = element.color;
        ctx.beginPath();
        ctx.arc(element.x + 15, element.y - 40, 60, 0, Math.PI * 2);
        ctx.fill();
    }
    
    function drawBookshelf(element) {
        const ctx = Game.ctx;
        
        // 책장 본체
        ctx.fillStyle = element.color;
        ctx.fillRect(element.x, element.y, 100, 200);
        
        // 선반
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(element.x, element.y + 40 * i, 100, 5);
        }
        
        // 책들
        const bookColors = ['#8B0000', '#00008B', '#006400', '#8B4513', '#4B0082'];
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 3; j++) {
                ctx.fillStyle = bookColors[(i + j) % bookColors.length];
                ctx.fillRect(element.x + 10 + j * 30, element.y + 40 * i + 10, 20, 25);
            }
        }
    }
    
    function drawWindow(element) {
        const ctx = Game.ctx;
        
        // 창문 프레임
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(element.x, element.y, 80, 100);
        
        // 창문 유리
        ctx.fillStyle = element.color;
        ctx.fillRect(element.x + 5, element.y + 5, 70, 90);
        
        // 창문 틀
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(element.x + 40, element.y + 5, 5, 90); // 수직 틀
        ctx.fillRect(element.x + 5, element.y + 45, 70, 5); // 수평 틀
    }
    
    function drawGate(element) {
        const ctx = Game.ctx;
        
        // 철문
        ctx.fillStyle = element.color;
        ctx.fillRect(element.x, element.y, 100, 150);
        
        // 문 장식
        ctx.fillStyle = '#000000';
        
        // 수직 장식
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(element.x + 20 + i * 30, element.y + 10, 5, 130);
        }
        
        // 수평 장식
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(element.x + 10, element.y + 30 + i * 30, 80, 5);
        }
        
        // 문고리
        ctx.beginPath();
        ctx.arc(element.x + 80, element.y + 75, 8, 0, Math.PI * 2);
        ctx.fill();
    }
    
    function drawWall(element) {
        const ctx = Game.ctx;
        
        // 벽돌 패턴
        ctx.fillStyle = element.color;
        ctx.fillRect(element.x, element.y, Game.width, 200);
        
        // 벽돌 그리기
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 10; i++) {
            for (let j = 0; j < 5; j++) {
                const brickX = element.x + i * 40;
                const brickY = element.y + j * 40;
                
                if (j % 2 === 0) {
                    ctx.strokeRect(brickX, brickY, 40, 40);
                } else {
                    ctx.strokeRect(brickX - 20, brickY, 40, 40);
                }
            }
        }
    }
    
    function renderCharacters() {
        const chapter = Chapters[Game.currentChapter];
        
        chapter.characters.forEach(charName => {
            drawCharacter(charName);
        });
    }
    
    function drawCharacter(charName) {
        const ctx = Game.ctx;
        const charData = Characters[charName];
        const position = Game.characterPositions[charName] || { x: 200, y: 400, scale: 1 };
        
        const scale = position.scale;
        const x = position.x;
        const y = position.y;
        const height = charData.height * 0.5 * scale;
        
        // 캐릭터 그리기 시작
        ctx.save();
        ctx.translate(x, y);
        
        // 발 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(0, height, 20 * scale, 10 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 몸통
        drawCharacterBody(charData, scale, height);
        
        // 머리
        drawCharacterHead(charData, scale, height);
        
        // 얼굴 특징
        drawCharacterFace(charData, scale, height);
        
        // 의상 (챕터별)
        drawCharacterOutfit(charData, scale, height);
        
        ctx.restore();
    }
    
    function drawCharacterBody(charData, scale, height) {
        const ctx = Game.ctx;
        const bodyHeight = height * 0.6;
        
        // 몸통
        ctx.fillStyle = '#F5DEB3'; // 피부색
        ctx.beginPath();
        ctx.ellipse(0, -bodyHeight * 0.2, 20 * scale, bodyHeight * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 목
        ctx.fillRect(-8 * scale, -bodyHeight * 0.5, 16 * scale, 15 * scale);
    }
    
    function drawCharacterHead(charData, scale, height) {
        const ctx = Game.ctx;
        
        // 얼굴
        ctx.fillStyle = '#F5DEB3';
        ctx.beginPath();
        ctx.ellipse(0, -height * 0.4, 25 * scale, 30 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 머리카락
        ctx.fillStyle = charData.hair.color;
        
        if (charData.name === '줄리') {
            // 줄리의 뽀글머리
            for (let i = 0; i < 10; i++) {
                const angle = (i / 10) * Math.PI * 2;
                const curlX = Math.cos(angle) * 25 * scale;
                const curlY = Math.sin(angle) * 25 * scale - height * 0.4;
                
                ctx.beginPath();
                ctx.arc(curlX, curlY, 10 * scale, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (charData.name === '셀린느') {
            // 셀린느의 긴 생머리
            ctx.beginPath();
            ctx.moveTo(-25 * scale, -height * 0.4);
            ctx.quadraticCurveTo(-10 * scale, -height * 0.2, -15 * scale, 0);
            ctx.quadraticCurveTo(-10 * scale, 20 * scale, 0, 30 * scale);
            ctx.quadraticCurveTo(10 * scale, 20 * scale, 15 * scale, 0);
            ctx.quadraticCurveTo(10 * scale, -height * 0.2, 25 * scale, -height * 0.4);
            ctx.closePath();
            ctx.fill();
        }
    }
    
    function drawCharacterFace(charData, scale, height) {
        const ctx = Game.ctx;
        const expression = charData.currentExpression || 'normal';
        const exprData = charData.expressions[expression];
        
        // 눈
        ctx.fillStyle = '#000000';
        
        if (exprData.eyes === 'wide') {
            // 놀란 눈
            ctx.beginPath();
            ctx.arc(-12 * scale, -height * 0.45, 4 * scale, 0, Math.PI * 2);
            ctx.arc(12 * scale, -height * 0.45, 4 * scale, 0, Math.PI * 2);
            ctx.fill();
        } else if (exprData.eyes === 'focused') {
            // 집중하는 눈 (줄게)
            ctx.fillRect(-15 * scale, -height * 0.46, 8 * scale, 2 * scale);
            ctx.fillRect(7 * scale, -height * 0.46, 8 * scale, 2 * scale);
        } else {
            // 기본 눈
            ctx.beginPath();
            ctx.arc(-10 * scale, -height * 0.45, 3 * scale, 0, Math.PI * 2);
            ctx.arc(10 * scale, -height * 0.45, 3 * scale, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 입
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2 * scale;
        ctx.lineCap = 'round';
        
        if (exprData.mouth === 'small_smile') {
            // 작은 미소
            ctx.beginPath();
            ctx.arc(0, -height * 0.35, 8 * scale, 0, Math.PI);
            ctx.stroke();
        } else if (exprData.mouth === 'wide_smile') {
            // 넓은 미소
            ctx.beginPath();
            ctx.arc(0, -height * 0.35, 12 * scale, 0, Math.PI);
            ctx.stroke();
        } else if (exprData.mouth === 'neutral') {
            // 중립적인 입
            ctx.beginPath();
            ctx.moveTo(-8 * scale, -height * 0.35);
            ctx.lineTo(8 * scale, -height * 0.35);
            ctx.stroke();
        } else {
            // 기본 입
            ctx.beginPath();
            ctx.moveTo(-6 * scale, -height * 0.35);
            ctx.lineTo(6 * scale, -height * 0.35);
            ctx.stroke();
        }
        
        // 줄리의 안경
        if (charData.name === '줄리' && charData.glasses) {
            ctx.strokeStyle = charData.glasses.color;
            ctx.lineWidth = 2 * scale;
            
            // 안경테
            ctx.beginPath();
            ctx.arc(-10 * scale, -height * 0.45, 8 * scale, 0, Math.PI * 2);
            ctx.arc(10 * scale, -height * 0.45, 8 * scale, 0, Math.PI * 2);
            ctx.stroke();
            
            // 안경 다리
            ctx.beginPath();
            ctx.moveTo(-18 * scale, -height * 0.45);
            ctx.lineTo(-25 * scale, -height * 0.4);
            ctx.moveTo(18 * scale, -height * 0.45);
            ctx.lineTo(25 * scale, -height * 0.4);
            ctx.stroke();
            
            // 안경 교량
            ctx.beginPath();
            ctx.moveTo(-2 * scale, -height * 0.45);
            ctx.lineTo(2 * scale, -height * 0.45);
            ctx.stroke();
        }
    }
    
    function drawCharacterOutfit(charData, scale, height) {
        const ctx = Game.ctx;
        const chapter = Chapters[Game.currentChapter];
        const chapterKey = `chapter${chapter.id}`;
        
        if (charData.outfits && charData.outfits[chapterKey]) {
            const outfit = charData.outfits[chapterKey];
            
            if (charData.name === '줄리') {
                drawJulieOutfit(outfit, scale, height);
            } else if (charData.name === '셀린느') {
                drawCelineOutfit(outfit, scale, height);
            }
        }
    }
    
    function drawJulieOutfit(outfit, scale, height) {
        const ctx = Game.ctx;
        
        // 챕터 1: 트렌치코트
        if (outfit.coat) {
            ctx.fillStyle = outfit.coat;
            
            // 코트 몸통
            ctx.beginPath();
            ctx.moveTo(-30 * scale, 0);
            ctx.lineTo(-35 * scale, -height * 0.6);
            ctx.lineTo(35 * scale, -height * 0.6);
            ctx.lineTo(30 * scale, 0);
            ctx.closePath();
            ctx.fill();
            
            // 코트 칼라
            ctx.beginPath();
            ctx.moveTo(-20 * scale, -height * 0.6);
            ctx.lineTo(-15 * scale, -height * 0.7);
            ctx.lineTo(15 * scale, -height * 0.7);
            ctx.lineTo(20 * scale, -height * 0.6);
            ctx.closePath();
            ctx.fill();
        }
        
        // 스카프
        if (outfit.scarf) {
            ctx.fillStyle = outfit.scarf;
            ctx.beginPath();
            ctx.ellipse(0, -height * 0.55, 25 * scale, 8 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function drawCelineOutfit(outfit, scale, height) {
        const ctx = Game.ctx;
        
        // 챕터 1: 빨간 코트
        if (outfit.coat) {
            ctx.fillStyle = outfit.coat;
            
            // 코트
            ctx.beginPath();
            ctx.moveTo(-25 * scale, 0);
            ctx.lineTo(-30 * scale, -height * 0.8);
            ctx.lineTo(30 * scale, -height * 0.8);
            ctx.lineTo(25 * scale, 0);
            ctx.closePath();
            ctx.fill();
            
            // 코트 단추
            ctx.fillStyle = '#000000';
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(0, -height * 0.5 + i * 20 * scale, 3 * scale, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // 모자 (챕터 1)
        if (outfit.hat) {
            ctx.fillStyle = outfit.hat;
            
            // 모자 본체
            ctx.beginPath();
            ctx.ellipse(0, -height * 0.7, 20 * scale, 10 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // 모자 윗부분
            ctx.beginPath();
            ctx.ellipse(0, -height * 0.8, 15 * scale, 8 * scale, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    function renderPickupItems(items) {
        const ctx = Game.ctx;
        
        items.forEach((item, index) => {
            const x = 100 + index * 100;
            const y = 500;
            
            switch (item) {
                case 'red_scarf':
                    drawRedScarf(x, y);
                    break;
                case 'old_key':
                    drawOldKey(x, y);
                    break;
                case 'magic_wand':
                    drawMagicWand(x, y);
                    break;
            }
        });
    }
    
    function drawRedScarf(x, y) {
        const ctx = Game.ctx;
        
        ctx.fillStyle = '#8B0000';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 20, y - 20, x + 40, y - 10, x + 60, y - 30);
        ctx.bezierCurveTo(x + 80, y - 50, x + 100, y - 40, x + 120, y - 20);
        ctx.lineWidth = 8;
        ctx.stroke();
    }
    
    function drawOldKey(x, y) {
        const ctx = Game.ctx;
        
        ctx.fillStyle = '#DAA520';
        
        // 키 머리
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // 키 몸통
        ctx.fillRect(x - 3, y, 6, 40);
        
        // 키 톱니
        ctx.fillRect(x - 10, y + 40, 20, 5);
        ctx.fillRect(x - 5, y + 45, 10, 5);
        ctx.fillRect(x - 8, y + 50, 16, 5);
    }
    
    function drawMagicWand(x, y) {
        const ctx = Game.ctx;
        
        // 지팡이 몸통
        const gradient = ctx.createLinearGradient(x, y, x, y + 80);
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, '#DAA520');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x - 3, y, 6, 80);
        
        // 별 장식
        ctx.fillStyle = '#FFFFFF';
        drawStar(x, y - 10, 5, 15, 5);
    }
    
    function drawStar(cx, cy, spikes, outerRadius, innerRadius) {
        const ctx = Game.ctx;
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fill();
    }
    
    function showTarotCards() {
        // 타로 카드 미니게임 UI
        const cards = ['매달린 사람', '전차', '은둔자', '태양', '죽음'];
        const container = document.getElementById('choices-container');
        
        container.innerHTML = '<div style="color:#fff; margin-bottom:10px; text-align:center;">타로 카드 선택</div>';
        container.classList.remove('hidden');
        
        cards.forEach((card, index) => {
            const cardBtn = document.createElement('button');
            cardBtn.className = 'choice-btn';
            cardBtn.textContent = card;
            cardBtn.addEventListener('click', () => revealTarotMeaning(card, index));
            container.appendChild(cardBtn);
        });
    }
    
    function revealTarotMeaning(cardName, index) {
        const meanings = [
            "새로운 관점, 항복, 다른 시각",
            "통제, 의지력, 방향성",
            "내면의 지혜, 고독, 명상",
            "행복, 성공, 긍정적 에너지",
            "변화, 종료, 새로운 시작"
        ];
        
        document.getElementById('speaker-name').textContent = cardName;
        document.getElementById('dialogue-text').textContent = meanings[index];
        
        setTimeout(() => {
            document.getElementById('choices-container').classList.add('hidden');
            advanceToNextChapter();
        }, 3000);
    }
    
    // 터치/마우스 이벤트 핸들러
    function handleTouchStart(event) {
        event.preventDefault();
        const touch = event.touches[0];
        Game.touchStartX = touch.clientX;
        Game.touchStartY = touch.clientY;
        
        handleInteraction(touch.clientX, touch.clientY);
    }
    
    function handleTouchMove(event) {
        event.preventDefault();
    }
    
    function handleTouchEnd(event) {
        event.preventDefault();
        
        if (event.changedTouches.length > 0) {
            const touch = event.changedTouches[0];
            const deltaX = Math.abs(touch.clientX - Game.touchStartX);
            const deltaY = Math.abs(touch.clientY - Game.touchStartY);
            
            // 스와이프 감지
            if (deltaX > 30 || deltaY > 30) {
                handleSwipe(touch.clientX, touch.clientY);
            }
        }
    }
    
    function handleMouseDown(event) {
        Game.touchStartX = event.clientX;
        Game.touchStartY = event.clientY;
    }
    
    function handleMouseMove(event) {
        // 마우스 이동 처리
    }
    
    function handleMouseUp(event) {
        const deltaX = Math.abs(event.clientX - Game.touchStartX);
        const deltaY = Math.abs(event.clientY - Game.touchStartY);
        
        if (deltaX < 5 && deltaY < 5) {
            handleInteraction(event.clientX, event.clientY);
        } else if (deltaX > 30 || deltaY > 30) {
            handleSwipe(event.clientX, event.clientY);
        }
    }
    
    function handleClick(event) {
        handleInteraction(event.clientX, event.clientY);
    }
    
    function handleInteraction(x, y) {
        if (Game.gameState === 'playing') {
            // 대화 진행
            if (Game.dialogueIndex > 0) {
                showNextDialogue();
            }
            
            // 아이템 픽업 체크
            if (Game.currentInteraction && Game.currentInteraction.type === 'pickup') {
                checkItemPickup(x, y);
            }
        }
    }
    
    function handleSwipe(endX, endY) {
        const deltaX = endX - Game.touchStartX;
        const deltaY = endY - Game.touchStartY;
        
        // 수평 스와이프
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 50) {
                // 오른쪽 스와이프
                handleRightSwipe();
            } else if (deltaX < -50) {
                // 왼쪽 스와이프
                handleLeftSwipe();
            }
        } else {
            // 수직 스와이프
            if (deltaY > 50) {
                // 아래로 스와이프
                handleDownSwipe();
            } else if (deltaY < -50) {
                // 위로 스와이프
                handleUpSwipe();
            }
        }
    }
    
    function handleRightSwipe() {
        // 캐릭터 이동 또는 장면 전환
        console.log('Right swipe detected');
    }
    
    function handleLeftSwipe() {
        console.log('Left swipe detected');
    }
    
    function handleUpSwipe() {
        console.log('Up swipe detected');
    }
    
    function handleDownSwipe() {
        console.log('Down swipe detected');
    }
    
    function checkItemPickup(x, y) {
        // 간단한 아이템 픽업 로직
        const items = Game.currentInteraction.items;
        const itemWidth = 100;
        
        items.forEach((item, index) => {
            const itemX = 100 + index * 100;
            const itemY = 500;
            
            if (x > itemX - 30 && x < itemX + 30 && y > itemY - 30 && y < itemY + 30) {
                // 아이템 획득
                Game.inventory.push(item);
                updateInventory();
                Game.currentInteraction.collected.push(item);
                
                // 모든 아이템을 획득하면 다음으로 진행
                if (Game.currentInteraction.collected.length === items.length) {
                    advanceToNextChapter();
                }
            }
        });
    }
    
    // 게임 루프
    function gameLoop(timestamp) {
        // FPS 계산
        Game.frames++;
        if (timestamp >= Game.lastRenderTime + 1000) {
            Game.fps = Math.round((Game.frames * 1000) / (timestamp - Game.lastRenderTime));
            Game.lastRenderTime = timestamp;
            Game.frames = 0;
            
            if (Game.debugMode) {
                updateDebugInfo();
            }
        }
        
        // 게임 상태에 따른 렌더링
        if (Game.gameState === 'playing') {
            renderBackground();
            renderCharacters();
            
            // 현재 상호작용 렌더링
            if (Game.currentInteraction && Game.currentInteraction.type === 'pickup') {
                renderPickupItems(Game.currentInteraction.items);
            }
        }
        
        requestAnimationFrame(gameLoop);
    }
    
    function updateFPS() {
        // FPS 업데이트
    }
    
    function updateDebugInfo() {
        const debugElement = document.getElementById('debug-info');
        if (debugElement) {
            debugElement.textContent = `챕터: ${Game.currentChapter + 1} | FPS: ${Game.fps} | 아이템: ${Game.inventory.length}`;
            debugElement.classList.remove('hidden');
        }
    }
    
    // 게임 시작
    window.addEventListener('DOMContentLoaded', init);
})();
