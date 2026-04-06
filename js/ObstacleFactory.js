/**
 * PADRÃO DE PROJETO: FACTORY
 */

window.NG = window.NG || {};

class Obstacle {
    constructor(x, y, width, height, speed, color) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.color = color;
        this.active = true;
        this.isCollectible = false; // Identificador de tipo
    }

    update() {
        this.x -= this.speed;
        if (this.x + this.width < 0) {
            this.active = false;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
    }
}

/**
 * MOEDA (NOVO TIPO DE ITEM)
 */
class Coin extends Obstacle {
    constructor(x, y) {
        super(x, y, 25, 25, 5, "#ffff00"); // Amarelo Brilhante
        this.isCollectible = true;
    }

    // Moeda tem visual circular
    draw(ctx) {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = "#ffff00";
        ctx.fillStyle = "#ffff00";
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class FastObstacle extends Obstacle {
    constructor(x, y) {
        super(x, y, 30, 30, 8, "#ff004c");
    }
}

class NormalObstacle extends Obstacle {
    constructor(x, y) {
        super(x, y, 50, 50, 5, "#ffae00");
    }
}

class LargeObstacle extends Obstacle {
    constructor(x, y) {
        super(x, y, 80, 80, 4, "#7b00ff");
    }
}

class ObstacleFactory {
    static createObstacle(type, x, y) {
        switch (type) {
            case 'COIN': return new Coin(x, y);
            case 'FAST': return new FastObstacle(x, y);
            case 'LARGE': return new LargeObstacle(x, y);
            case 'NORMAL':
            default:
                return new NormalObstacle(x, y);
        }
    }

    static getRandomType() {
        // Agora com chance de moedas
        const r = Math.random();
        if (r < 0.2) return 'COIN'; // 20% de chance de moeda
        if (r < 0.5) return 'FAST';
        if (r < 0.7) return 'LARGE';
        return 'NORMAL';
    }
}

// Attach to namespace
window.NG.ObstacleFactory = ObstacleFactory;
