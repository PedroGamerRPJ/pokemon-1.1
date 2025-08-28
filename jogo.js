// Variáveis globais do jogo
let gameState = 'capture'; // 'capture', 'escape', 'victory', 'defeat'
let pokemonEscolhido = 'Pikachu';
let captureProgress = 0;
let escapeTimer = 60;
let policeDistance = 100;
let playerPosition = 20; // Posição do jogador em %
let obstacles = [];
let gameInterval;
let escapeInterval;
let obstacleInterval;

// Elementos DOM
const captureScreen = document.getElementById('captureScreen');
const escapeScreen = document.getElementById('escapeScreen');
const victoryScreen = document.getElementById('victoryScreen');
const defeatScreen = document.getElementById('defeatScreen');
const throwButton = document.getElementById('throwPokeball');
const pokeball = document.getElementById('pokeball');
const pokeballContainer = document.getElementById('pokeballContainer');
const ashPlayer = document.getElementById('ashPlayer');
const pikachuTarget = document.getElementById('pikachuTarget');
const captureEffects = document.getElementById('captureEffects');
const progressBar = document.getElementById('captureProgress');
const progressText = document.getElementById('progressText');
const pokemonNameEl = document.getElementById('pokemonName');
const pokemonHealthEl = document.getElementById('pokemonHealth');
const escapeTimerEl = document.getElementById('escapeTimer');
const policeDistanceEl = document.getElementById('policeDistance');
const playerRunner = document.getElementById('playerRunner');
const policeOfficer = document.getElementById('policeOfficer');
const obstaclesContainer = document.getElementById('obstacles');

// Inicialização do jogo
document.addEventListener('DOMContentLoaded', () => {
    // Recuperar Pokémon escolhido
    const savedPokemon = localStorage.getItem('pokemonEscolhido');
    if (savedPokemon) {
        pokemonEscolhido = savedPokemon;
        pokemonNameEl.textContent = pokemonEscolhido;
        document.getElementById('capturedPokemon').textContent = pokemonEscolhido;
        document.getElementById('finalPokemon').textContent = pokemonEscolhido;
    }
    
    initializeCaptureGame();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    throwButton.addEventListener('click', throwPokeball);
    
    // Controles de teclado para a fuga
    document.addEventListener('keydown', handleKeyPress);
    
    // Prevenir scroll da página
    document.addEventListener('keydown', (e) => {
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }
    });
}

// Inicializar jogo de captura
function initializeCaptureGame() {
    gameState = 'capture';
    captureProgress = 0;
    updateProgressBar();
    progressText.textContent = 'Prepare-se para capturar!';
    
    // Resetar animações
    ashPlayer.classList.remove('ash-throwing');
    pikachuTarget.classList.remove('pikachu-captured');
    pokeball.classList.remove('pokeball-throwing', 'pokeball-capturing');
    pokeballContainer.style.opacity = '0';
}

// Lançar Pokébola
function throwPokeball() {
    if (gameState !== 'capture') return;
    
    throwButton.disabled = true;
    progressText.textContent = 'Lançando Pokébola...';
    
    // Animações
    ashPlayer.classList.add('ash-throwing');
    pokeballContainer.style.opacity = '1';
    pokeball.classList.add('pokeball-throwing');
    
    // Efeito de flash
    createCaptureFlash();
    
    setTimeout(() => {
        startCaptureSequence();
    }, 2000);
}

// Criar efeito de flash
function createCaptureFlash() {
    const flash = document.createElement('div');
    flash.className = 'capture-flash';
    captureEffects.appendChild(flash);
    
    setTimeout(() => {
        captureEffects.removeChild(flash);
    }, 500);
}

// Iniciar sequência de captura
function startCaptureSequence() {
    pokeball.classList.remove('pokeball-throwing');
    pokeball.classList.add('pokeball-capturing');
    progressText.textContent = 'Capturando...';
    
    // Simular processo de captura
    const captureInterval = setInterval(() => {
        captureProgress += Math.random() * 15 + 5;
        updateProgressBar();
        
        if (captureProgress >= 100) {
            clearInterval(captureInterval);
            completeCaptureSequence();
        }
    }, 300);
}

// Completar sequência de captura
function completeCaptureSequence() {
    captureProgress = 100;
    updateProgressBar();
    progressText.textContent = 'Pokémon capturado!';
    
    // Animação do Pikachu sendo capturado
    pikachuTarget.classList.add('pikachu-captured');
    
    setTimeout(() => {
        progressText.textContent = 'Prepare-se para fugir!';
        setTimeout(() => {
            startEscapeGame();
        }, 2000);
    }, 2000);
}

// Atualizar barra de progresso
function updateProgressBar() {
    progressBar.style.width = `${Math.min(captureProgress, 100)}%`;
    pokemonHealthEl.style.width = `${Math.max(100 - captureProgress, 0)}%`;
}

// Iniciar jogo de fuga
function startEscapeGame() {
    gameState = 'escape';
    captureScreen.classList.remove('active');
    escapeScreen.classList.add('active');
    
    // Resetar variáveis da fuga
    escapeTimer = 60;
    policeDistance = 100;
    playerPosition = 20;
    obstacles = [];
    
    // Iniciar timers e spawning de obstáculos
    startEscapeTimer();
    startPoliceChase();
    startObstacleSpawning();
}

// Timer da fuga
function startEscapeTimer() {
    escapeInterval = setInterval(() => {
        escapeTimer--;
        escapeTimerEl.textContent = escapeTimer;
        
        if (escapeTimer <= 0) {
            clearInterval(escapeInterval);
            endGame('victory');
        }
    }, 1000);
}

// Perseguição policial
function startPoliceChase() {
    gameInterval = setInterval(() => {
        // Policial se aproxima gradualmente
        policeDistance -= Math.random() * 2 + 0.5;
        
        // Verificar colisão com obstáculos
        checkObstacleCollisions();
        
        // Atualizar display
        policeDistanceEl.textContent = `${Math.max(Math.round(policeDistance), 0)}m`;
        
        // Verificar se policial pegou o jogador
        if (policeDistance <= 0) {
            clearInterval(gameInterval);
            clearInterval(escapeInterval);
            endGame('defeat');
        }
    }, 100);
}

// Spawning de obstáculos
function startObstacleSpawning() {
    obstacleInterval = setInterval(() => {
        createObstacle();
    }, 2000 + Math.random() * 1000);
}

// Criar obstáculo
function createObstacle() {
    const obstacleTypes = ['car', 'post', 'trash'];
    const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
    
    const obstacle = document.createElement('div');
    obstacle.className = `obstacle ${type}`;
    obstacle.style.bottom = `${20 + Math.random() * 30}%`;
    obstacle.style.right = '-100px';
    
    obstaclesContainer.appendChild(obstacle);
    obstacles.push({
        element: obstacle,
        position: -100,
        type: type
    });
    
    // Remover obstáculo após sair da tela
    setTimeout(() => {
        if (obstacle.parentNode) {
            obstaclesContainer.removeChild(obstacle);
            obstacles = obstacles.filter(obs => obs.element !== obstacle);
        }
    }, 4000);
}

// Verificar colisões com obstáculos
function checkObstacleCollisions() {
    obstacles.forEach(obstacle => {
        obstacle.position += 2; // Velocidade do obstáculo
        obstacle.element.style.right = `${obstacle.position}px`;
        
        // Verificar colisão com jogador
        const obstacleLeft = window.innerWidth - obstacle.position - 80; // Largura aproximada do obstáculo
        const obstacleRight = window.innerWidth - obstacle.position;
        const playerLeft = (playerPosition / 100) * window.innerWidth;
        const playerRight = playerLeft + 60; // Largura do jogador
        
        if (obstacleLeft < playerRight && obstacleRight > playerLeft) {
            // Colisão detectada - desacelerar jogador
            policeDistance -= 5;
            
            // Efeito visual de colisão
            playerRunner.style.filter = 'brightness(0.5)';
            setTimeout(() => {
                playerRunner.style.filter = 'brightness(1)';
            }, 200);
        }
    });
}

// Controles de teclado
function handleKeyPress(event) {
    if (gameState !== 'escape') return;
    
    switch(event.key) {
        case 'ArrowLeft':
            movePlayer('left');
            break;
        case 'ArrowRight':
            movePlayer('right');
            break;
    }
}

// Mover jogador
function movePlayer(direction) {
    const moveSpeed = 5;
    
    if (direction === 'left' && playerPosition > 5) {
        playerPosition -= moveSpeed;
    } else if (direction === 'right' && playerPosition < 80) {
        playerPosition += moveSpeed;
    }
    
    playerRunner.style.left = `${playerPosition}%`;
    
    // Ganhar distância do policial ao se mover
    policeDistance += 0.5;
}

// Finalizar jogo
function endGame(result) {
    clearInterval(gameInterval);
    clearInterval(escapeInterval);
    clearInterval(obstacleInterval);
    
    gameState = result;
    escapeScreen.classList.remove('active');
    
    if (result === 'victory') {
        document.getElementById('escapeTime').textContent = `${60 - escapeTimer}s`;
        victoryScreen.classList.add('active');
    } else if (result === 'defeat') {
        document.getElementById('survivedTime').textContent = `${60 - escapeTimer}s`;
        defeatScreen.classList.add('active');
        startDefeatTimer();
    }
}

// Timer de redirecionamento na derrota
function startDefeatTimer() {
    let redirectTimer = 5;
    const timerElement = document.getElementById('redirectTimer');
    
    const redirectInterval = setInterval(() => {
        redirectTimer--;
        timerElement.textContent = redirectTimer;
        
        if (redirectTimer <= 0) {
            clearInterval(redirectInterval);
            // Fechar a aba/janela
            window.close();
            // Se não conseguir fechar, redirecionar para uma página em branco
            setTimeout(() => {
                window.location.href = 'about:blank';
            }, 100);
        }
    }, 1000);
}

// Voltar ao início
function voltarInicio() {
    // Limpar localStorage
    localStorage.removeItem('pokemonEscolhido');
    
    // Voltar para a página principal
    window.location.href = 'index.html';
}

// Controles touch para dispositivos móveis
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchend', (e) => {
    if (gameState !== 'escape') return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Detectar swipe horizontal
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX > 0) {
            movePlayer('right');
        } else {
            movePlayer('left');
        }
    }
});

// Prevenir zoom em dispositivos móveis
document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) {
        e.preventDefault();
    }
}, { passive: false });

// Adicionar instruções para dispositivos móveis
if ('ontouchstart' in window) {
    const instructions = document.querySelector('.control-instructions');
    if (instructions) {
        instructions.innerHTML = `
            <p>Deslize para a esquerda ← ou direita → para desviar!</p>
            <p>Não deixe o policial te pegar!</p>
        `;
    }
}

