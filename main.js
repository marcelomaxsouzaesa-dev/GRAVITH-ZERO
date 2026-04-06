/**
 * MAIN.JS - GRAVITH ZERO
 */

document.addEventListener('DOMContentLoaded', () => {
    const manager = window.NG.gameManager;
    manager.init('game-canvas');

    const scoreValue = document.getElementById('score-value');
    const coinValue = document.getElementById('coin-value');
    const gravityValue = document.getElementById('gravity-value');
    const finalScoreValue = document.getElementById('final-score-value');
    const finalCoinsValue = document.getElementById('final-coins-value');
    
    const screenMenu = document.getElementById('screen-menu');
    const screenGameOver = document.getElementById('screen-gameover');
    const screenShop = document.getElementById('screen-shop');
    const hud = document.getElementById('hud');
    
    const shopBalance = document.getElementById('shop-balance');
    const btnShop = document.getElementById('btn-shop');
    const btnStart = document.getElementById('btn-start');
    const btnCloseShop = document.getElementById('btn-close-shop');

    // UI INICIAL
    coinValue.textContent = manager.coinsTotal;

    // --- MANIPULAÇÃO DE ABAS (SHOP) ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.shop-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.add('hidden'));
            
            btn.classList.add('active');
            document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
        });
    });

    // --- EVENTOS (OBSERVERS) ---

    window.NG.eventSystem.subscribe(window.NG.GameEvents.SCORE_UPDATE, (score) => {
        scoreValue.textContent = score.toString().padStart(5, '0');
    });

    window.NG.eventSystem.subscribe(window.NG.GameEvents.COIN_COLLECTED, (data) => {
        coinValue.textContent = data.total;
    });

    window.NG.eventSystem.subscribe(window.NG.GameEvents.GRAVITY_SWITCH, (data) => {
        gravityValue.textContent = data.strategy;
        gravityValue.style.color = data.strategy === 'NORMAL' ? '#00f2ff' : '#ff00e1';
    });

    window.NG.eventSystem.subscribe(window.NG.GameEvents.GAME_START, () => {
        screenMenu.classList.add('hidden');
        screenGameOver.classList.add('hidden');
        hud.classList.remove('hidden');
    });

    window.NG.eventSystem.subscribe(window.NG.GameEvents.GAME_OVER, (finalScore) => {
        screenGameOver.classList.remove('hidden');
        finalScoreValue.textContent = finalScore;
        finalCoinsValue.textContent = manager.coinsSession;
        updateScoreRanking(finalScore);
    });

    // --- LÓGICA DA LOJA (SKINS & UPGRADES) ---

    btnShop.addEventListener('click', () => {
        screenShop.classList.remove('hidden');
        shopBalance.textContent = manager.coinsTotal;
        updateShopUI();
    });

    btnStart.addEventListener('click', () => manager.start());
    btnCloseShop.addEventListener('click', () => screenShop.classList.add('hidden'));

    function updateShopUI() {
        const purchasedSkins = JSON.parse(localStorage.getItem('gravith_purchased_skins') || '["skin_origin"]');
        const equippedSkin = localStorage.getItem('gravith_equipped_skin') || 'ORIGIN';

        document.querySelectorAll('.shop-item').forEach(item => {
            const id = item.dataset.id;
            const price = parseInt(item.dataset.price);
            const btn = item.querySelector('button');

            if (id.startsWith('skin_')) {
                const skinKey = id.replace('skin_', '').toUpperCase();
                if (purchasedSkins.includes(id)) {
                    if (equippedSkin === skinKey) {
                        btn.textContent = "EQUIPADO";
                        btn.classList.add('active-skin');
                        btn.disabled = true;
                    } else {
                        btn.textContent = "EQUIPAR";
                        btn.classList.add('equip-btn');
                        btn.onclick = () => equipSkin(skinKey);
                    }
                } else {
                    btn.textContent = price + " CRÉDITOS";
                    btn.onclick = () => buyItem(id, price);
                }
            } else {
                // Upgrades (ex: shield)
                btn.onclick = () => buyItem(id, price);
            }
        });
    }

    function buyItem(id, price) {
        if (manager.coinsTotal >= price) {
            manager.coinsTotal -= price;
            localStorage.setItem('antigravity_coins', manager.coinsTotal);
            shopBalance.textContent = manager.coinsTotal;
            coinValue.textContent = manager.coinsTotal;

            if (id.startsWith('skin_')) {
                let purchased = JSON.parse(localStorage.getItem('gravith_purchased_skins') || '["skin_origin"]');
                purchased.push(id);
                localStorage.setItem('gravith_purchased_skins', JSON.stringify(purchased));
                const skinKey = id.replace('skin_', '').toUpperCase();
                equipSkin(skinKey);
            } else if (id === 'shield') {
                manager.hasShield = true;
                alert("ESCUDO ATIVADO!");
            }
            updateShopUI();
        } else {
            alert("CRÉDITOS INSUFICIENTES!");
        }
    }

    function equipSkin(skinKey) {
        localStorage.setItem('gravith_equipped_skin', skinKey);
        manager.player.skinId = skinKey;
        updateShopUI();
    }

    // --- RANKING ---

    function updateScoreRanking(score) {
        let scores = JSON.parse(localStorage.getItem('gravith_scores') || '[]');
        if (score > 0) {
            scores.push({ date: new Date().toLocaleDateString(), score: score });
            scores.sort((a, b) => b.score - a.score);
            scores = scores.slice(0, 5);
            localStorage.setItem('gravith_scores', JSON.stringify(scores));
        }
        renderRanking(scores);
    }

    function renderRanking(scores) {
        const list = document.getElementById('ranking-list');
        list.innerHTML = scores.map(s => 
            `<li><span>${s.date}</span> <strong>${s.score}</strong></li>`
        ).join('');
    }

    renderRanking(JSON.parse(localStorage.getItem('gravith_scores') || '[]'));
});
