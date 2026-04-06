/**
 * PADRÃO DE PROJETO: SINGLETON
 */

window.NG = window.NG || {};

class GameManager {
    constructor() {
        if (GameManager.instance) {
            return GameManager.instance;
        }
        
        this.canvas = null;
        this.ctx = null;
        this.player = null;
        this.obstacles = [];
        this.score = 0;
        this.coinsSession = 0; // Moedas na partida atual
        this.coinsTotal = parseInt(localStorage.getItem('antigravity_coins') || '0'); // Persistente
        this.gameState = 'MENU';
        this.lastTime = 0;
        this.spawnTimer = 0;
        this.difficulty = 1;
        this.hasShield = false; // NOVO: Estado do item comprado

        GameManager.instance = this;
    }

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        this.canvas.width = 800;
        this.canvas.height = 400;

        this.player = new window.NG.Player(this.canvas.width, this.canvas.height);

        // Inscrever nos eventos (Observer)
        window.NG.eventSystem.subscribe(window.NG.GameEvents.COLLISION, () => {
            if (this.hasShield) {
                this.hasShield = false;
                // Efeito visual poderia ser disparado aqui
                return;
            }
            this.gameOver();
        });
        
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault(); 
                if (this.gameState === 'PLAYING') {
                    this.player.switchGravity();
                } else if (this.gameState === 'MENU' || this.gameState === 'GAMEOVER') {
                    this.start();
                }
            }
        });

        this.draw();
    }

    start() {
        this.obstacles = [];
        this.score = 0;
        this.coinsSession = 0; // Reset da sessão
        this.difficulty = 1;
        this.gameState = 'PLAYING';
        this.player.position.y = this.canvas.height / 2;
        this.player.velocity.y = 0;
        this.spawnTimer = 0;
        this.lastTime = performance.now();
        
        window.NG.eventSystem.notify(window.NG.GameEvents.GAME_START);
        requestAnimationFrame((time) => this.loop(time));
    }

    loop(timestamp) {
        if (this.gameState !== 'PLAYING') return;

        const deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((time) => this.loop(time));
    }

    update(deltaTime) {
        this.player.update(deltaTime);

        // Sistema de Spawn
        this.spawnTimer += 1;
        // DIFICULDADE ACELERADA: Reduz o intervalo de spawn mais rápido
        const spawnInterval = Math.max(20, 100 - this.difficulty * 4); // Redução mais íngreme (antes era *2)
        
        if (this.spawnTimer > spawnInterval) {
            const type = window.NG.ObstacleFactory.getRandomType();
            const y = Math.random() < 0.5 ? 0 : this.canvas.height - 50; 
            const finalY = (y === 0) ? 0 : this.canvas.height - (type === 'LARGE' ? 80 : 50);
            
            this.obstacles.push(window.NG.ObstacleFactory.createObstacle(type, this.canvas.width, finalY));
            this.spawnTimer = 0;
        }

        this.obstacles.forEach((entity, index) => {
            // A velocidade da entidade agora é multiplicada pela dificuldade global
            entity.x -= entity.speed * (1 + this.difficulty * 0.1); 
            
            if (this.checkCollision(this.player, entity)) {
                if (entity.isCollectible) {
                    // COLETA DE MOEDA
                    this.coinsSession++;
                    this.coinsTotal++;
                    this.obstacles.splice(index, 1);
                    localStorage.setItem('antigravity_coins', this.coinsTotal);
                    window.NG.eventSystem.notify(window.NG.GameEvents.COIN_COLLECTED, {
                        session: this.coinsSession,
                        total: this.coinsTotal
                    });
                } else {
                    // COLISÃO COM OBSTÁCULO
                    window.NG.eventSystem.notify(window.NG.GameEvents.COLLISION);
                }
            }

            // Remoção de entidades fora da tela
            if (entity.x + entity.width < 0) {
                this.obstacles.splice(index, 1);
                if (!entity.isCollectible) {
                    this.score += 10;
                    window.NG.eventSystem.notify(window.NG.GameEvents.SCORE_UPDATE, this.score);
                    
                    // ACELERAÇÃO DE DIFICULDADE MAIOR (0.3 em vez de 0.1)
                    this.difficulty += 0.3;
                }
            }
        });
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.position.x < rect2.x + rect2.width &&
            rect1.position.x + rect1.width > rect2.x &&
            rect1.position.y < rect2.y + rect2.height &&
            rect1.position.y + rect1.height > rect2.y
        );
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackgroundGrid();
        this.player.draw(this.ctx);
        this.obstacles.forEach(obs => obs.draw(this.ctx));
    }

    drawBackgroundGrid() {
        this.ctx.strokeStyle = "rgba(43, 0, 107, 0.1)";
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.canvas.width; i += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i < this.canvas.height; i += 40) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
    }

    gameOver() {
        this.gameState = 'GAMEOVER';
        window.NG.eventSystem.notify(window.NG.GameEvents.GAME_OVER, this.score);
    }
}

// Global instance
window.NG.gameManager = new GameManager();
