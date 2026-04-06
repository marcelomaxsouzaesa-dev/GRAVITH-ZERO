/**
 * CLASSE PLAYER - GRAVITH ZERO
 */

window.NG = window.NG || {};

class Player {
    constructor(canvasWidth, canvasHeight) {
        this.width = 40;
        this.height = 40;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.screenHeight = canvasHeight;

        this.position = { x: 100, y: canvasHeight / 2 - this.height / 2 };
        this.velocity = { x: 0, y: 0 };
        
        // SISTEMA DE SKINS
        this.skinId = localStorage.getItem('gravith_equipped_skin') || 'ORIGIN';

        this.strategies = {
            NORMAL: new window.NG.NormalGravity(),
            INVERTED: new window.NG.InvertedGravity()
        };

        this.currentStrategy = this.strategies.NORMAL;
    }

    switchGravity() {
        if (this.currentStrategy instanceof window.NG.NormalGravity) {
            this.currentStrategy = this.strategies.INVERTED;
        } else {
            this.currentStrategy = this.strategies.NORMAL;
        }

        window.NG.eventSystem.notify(window.NG.GameEvents.GRAVITY_SWITCH, {
            strategy: (this.currentStrategy instanceof window.NG.NormalGravity) ? 'NORMAL' : 'INVERTED'
        });
    }

    update(deltaTime) {
        this.currentStrategy.apply(this, deltaTime);
    }

    draw(ctx) {
        ctx.save();
        
        // Cor dinâmica baseada na gravidade
        const color = (this.currentStrategy instanceof window.NG.NormalGravity) ? "#00f2ff" : "#ff00e1";
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        // RENDERIZAÇÃO POR SKIN (Polimorfismo Visual)
        switch(this.skinId) {
            case 'NEON_BLOCK':
                this.drawBlock(ctx);
                break;
            case 'CYBER_TRIANGLE':
                this.drawTriangle(ctx);
                break;
            case 'ORIGIN':
            default:
                this.drawDiamond(ctx);
                break;
        }
        
        ctx.restore();
    }

    drawDiamond(ctx) {
        ctx.beginPath();
        ctx.moveTo(this.position.x + this.width / 2, this.position.y);
        ctx.lineTo(this.position.x + this.width, this.position.y + this.height / 2);
        ctx.lineTo(this.position.x + this.width / 2, this.position.y + this.height);
        ctx.lineTo(this.position.x, this.position.y + this.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawBlock(ctx) {
        // Quadrado com borda interna (estilo high-tech)
        ctx.fillRect(this.position.x, this.position.y, this.width, this.height);
        ctx.strokeStyle = "#fff";
        ctx.strokeRect(this.position.x + 5, this.position.y + 5, this.width - 10, this.height - 10);
    }

    drawTriangle(ctx) {
        ctx.beginPath();
        const orientation = (this.currentStrategy instanceof window.NG.NormalGravity) ? 1 : -1;
        if (orientation === 1) {
            ctx.moveTo(this.position.x, this.position.y + this.height);
            ctx.lineTo(this.position.x + this.width / 2, this.position.y);
            ctx.lineTo(this.position.x + this.width, this.position.y + this.height);
        } else {
            ctx.moveTo(this.position.x, this.position.y);
            ctx.lineTo(this.position.x + this.width / 2, this.position.y + this.height);
            ctx.lineTo(this.position.x + this.width, this.position.y);
        }
        ctx.closePath();
        ctx.fill();
    }
}

window.NG.Player = Player;
