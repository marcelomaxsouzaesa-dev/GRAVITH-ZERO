/**
 * PADRÃO DE PROJETO: OBSERVER (SISTEMA DE EVENTOS)
 */

window.NG = window.NG || {};

window.NG.GameEvents = {
    COLLISION: 'COLLISION',
    GRAVITY_SWITCH: 'GRAVITY_SWITCH',
    SCORE_UPDATE: 'SCORE_UPDATE',
    COIN_COLLECTED: 'COIN_COLLECTED', // NOVO: Coleta de moedas
    PURCHASE_SUCCESS: 'PURCHASE_SUCCESS', // NOVO: Compra concluída
    GAME_START: 'GAME_START',
    GAME_OVER: 'GAME_OVER'
};

class EventSystem {
    constructor() {
        this.listeners = {};
    }

    subscribe(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }

    notify(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
}

// Global instance
window.NG.eventSystem = new EventSystem();
