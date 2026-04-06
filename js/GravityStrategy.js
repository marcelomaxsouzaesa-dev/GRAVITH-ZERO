/**
 * PADRÃO DE PROJETO: STRATEGY
 */

window.NG = window.NG || {};

class GravityStrategy {
    apply(player, deltaTime) {
        throw new Error("Method 'apply' must be implemented.");
    }
}

/**
 * Normal
 */
class NormalGravity extends GravityStrategy {
    constructor() {
        super();
        this.gravityForce = 0.5;
    }

    apply(player) {
        player.velocity.y += this.gravityForce;
        player.position.y += player.velocity.y;

        if (player.position.y + player.height > player.screenHeight) {
            player.position.y = player.screenHeight - player.height;
            player.velocity.y = 0;
        }
    }
}

/**
 * Inverted
 */
class InvertedGravity extends GravityStrategy {
    constructor() {
        super();
        this.gravityForce = -0.5;
    }

    apply(player) {
        player.velocity.y += this.gravityForce;
        player.position.y += player.velocity.y;

        if (player.position.y < 0) {
            player.position.y = 0;
            player.velocity.y = 0;
        }
    }
}

// Atach classes to namespace
window.NG.NormalGravity = NormalGravity;
window.NG.InvertedGravity = InvertedGravity;
