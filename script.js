// Конфиг недвижимости (10 вилл, самая дорогая 350 млн)
const VILLAS_DATA = [
    { id: 'v1', name: 'Капсула-Смарт', desc: 'Стартовый микро-дом.', price: 150, icon: '🛖' },
    { id: 'v2', name: 'Трейлер Инвестора', desc: 'Уютный фургон на колесах.', price: 1200, icon: '🚐' },
    { id: 'v3', name: 'Бунгало у Реки', desc: 'Простой домик вдали от шума.', price: 9000, icon: '🏡' },
    { id: 'v4', name: 'Загородный Коттедж', desc: 'Два этажа и небольшой газон.', price: 65000, icon: '🏠' },
    { id: 'v5', name: 'Таунхаус Геймера', desc: 'Отдельное крыло с оптоволокном.', price: 420000, icon: '🏢' },
    { id: 'v6', name: 'Хай-Тек Особняк', desc: 'Умный дом с бассейном.', price: 2500000, icon: '🏣' },
    { id: 'v7', name: 'Резиденция в Сити', desc: 'Собственный закрытый этаж.', price: 14000000, icon: '🏰' },
    { id: 'v8', name: 'Вилла "Neon Oasis"', desc: 'Огромный дом у залива.', price: 55000000, icon: '🕌' },
    { id: 'v9', name: 'Пентхаус "Sky High"', desc: 'Вертолетная площадка в комплекте.', price: 160000000, icon: '🛕' },
    { id: 'v10', name: 'Вилла "Chrome Horizon"', desc: 'Ультимативный дворец миллионера.', price: 350000000, icon: '🏝️' }
];

// Конфиг бизнеса (Пассивный доход)
const BIZ_DATA = [
    { id: 'b1', name: 'Канал про крипту', desc: 'Посты с реферальными ссылками.', price: 60, ps: 1, icon: '📱' },
    { id: 'b2', name: 'ASMR Стриминг', desc: 'Трансляции круглые сутки.', price: 500, ps: 8, icon: '🎙️' },
    { id: 'b3', name: 'Магазин мерча', desc: 'Продажа худи для гиков.', price: 3500, ps: 65, icon: '👕' },
    { id: 'b4', name: 'Офис Разработки', desc: 'Аутсорс мобильных кликеров.', price: 24000, ps: 410, icon: '💻' },
    { id: 'b5', name: 'Блокчейн Стартап', desc: 'Собственная экосистема.', price: 150000, ps: 2800, icon: '🏢' }
];

// Крипта со статичными "красивыми" графиками из полилиний
const CRYPTO_DATA = [
    { id: 'cr1', name: 'Geek-Coin (GC)', price: 364785, points: '0,35 40,10 80,40 120,5 160,25 200,2 240,20 300,5' },
    { id: 'cr2', name: 'Solana-Hype (SH)', price: 142, points: '0,40 60,20 120,35 180,10 240,30 300,15' },
    { id: 'cr3', name: 'MemeHype (MM)', price: 1, points: '0,20 50,22 100,18 150,25 200,20 250,22 300,19' }
];

// Состояние игры
let user = {
    username: '',
    coins: 0,
    level: 1,
    clickPower: 1,
    clickCost: 50,
    passiveIncome: 0,
    villasOwned: [],
    bizCount: {},
    cryptoOwned: { cr1: 0, cr2: 0, cr3: 0 }
};

document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    initDOM();
    buildMarket();
    
    if (!user.username) {
        document.getElementById('auth-modal').style.display = 'flex';
    } else {
        document.getElementById('auth-modal').style.display = 'none';
        runGameLoop();
    }
});

function loadProfile() {
    const data = localStorage.getItem('hk_geekcoin_save');
    if (data) {
        try { user = { ...user, ...JSON.parse(data) }; } catch(e) {}
    }
}

function saveProfile() {
    localStorage.setItem('hk_geekcoin_save', JSON.stringify(user));
}

function runGameLoop() {
    // ВОТ ЭТА СТРОКА ИСПРАВЛЯЕТ ОШИБКУ (включает видимость игры):
    document.getElementById('app').style.display = 'flex'; 

    recalcPassive();
    updateScreen();
    
    // Ежесекундное начисление прибыли
    setInterval(() => {
        user.coins += user.passiveIncome;
        processLevelLogic();
        updateScreen();
    }, 1000);

    // Автосохранение
    setInterval(saveProfile, 8000);
}

// Формула уровней (Экспонента: 1 уровень = 150, 1000 уровень = 10 млрд)
function getCostForLevel(lvl) {
    if (lvl >= 1000) return 10000000000;
    return Math.floor(150 * Math.pow(1.01819615, lvl - 1));
}

function processLevelLogic() {
    let req = getCostForLevel(user.level);
    while (user.coins >= req && user.level < 1000) {
        user.coins -= req;
        user.level++;
        req = getCostForLevel(user.level);
    }
}

function recalcPassive() {
    let sum = 0;
    BIZ_DATA.forEach(b => {
        const owned = user.bizCount[b.id] || 0;
        sum += owned * b.ps;
    });
    user.passiveIncome = sum;
}

function buildMarket() {
    // Рендер Недвижимости
    const reBox = document.getElementById('realestate-list');
    reBox.innerHTML = '';
    VILLAS_DATA.forEach(v => {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <div class="item-pic">${v.icon}</div>
            <h4>${v.name}</h4>
            <p>${v.desc}</p>
            <div class="buy-block">
                <span class="price-tag">${v.price.toLocaleString()} GC</span>
                <button class="buy-mini-btn" id="btn-re-${v.id}" onclick="buyVilla('${v.id}')">Купить</button>
            </div>
        `;
        reBox.appendChild(div);
    });

    // Рендер Крипты
    const crBox = document.getElementById('crypto-list');
    crBox.innerHTML = '';
    CRYPTO_DATA.forEach(c => {
        const div = document.createElement('div');
        div.className = 'crypto-row';
        div.innerHTML = `
            <div class="crypto-top">
                <span>${c.name}</span>
                <span style="color:#f3ba2f;">$${c.price.toLocaleString()}</span>
            </div>
            <div class="chart-box">
                <svg width="100%" height="100%" viewBox="0 0 300 45" preserveAspectRatio="none">
                    <polyline points="${c.points}" fill="none" stroke="#f3ba2f" stroke-width="2.5"/>
                </svg>
            </div>
            <div class="crypto-bottom">
                <div class="crypto-wallet">В портфеле: <span id="cr-owned-${c.id}">0</span></div>
                <div class="crypto-btns">
                    <button class="c-btn buy" onclick="tradeCoin('${c.id}', 'buy')">Купить</button>
                    <button class="c-btn sell" onclick="tradeCoin('${c.id}', 'sell')">Продать</button>
                </div>
            </div>
        `;
        crBox.appendChild(div);
    });

    // Рендер Бизнеса
    const bizBox = document.getElementById('business-list');
    bizBox.innerHTML = '';
    BIZ_DATA.forEach(b => {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <div class="item-pic">${b.icon}</div>
            <h4>${b.name}</h4>
            <div class="item-profit">+${b.ps} GC/сек</div>
            <div class="buy-block">
                <span class="price-tag" id="price-biz-${b.id}">${b.price.toLocaleString()} GC</span>
                <button class="buy-mini-btn" id="btn-biz-${b.id}" onclick="buyBiz('${b.id}')">Купить (<span id="count-biz-${b.id}">0</span>)</button>
            </div>
        `;
        bizBox.appendChild(div);
    });
}

window.buyVilla = function(id) {
    const villa = VILLAS_DATA.find(v => v.id === id);
    if (!villa || user.villasOwned.includes(id)) return;

    if (user.coins >= villa.price) {
        user.coins -= villa.price;
        user.villasOwned.push(id);
        updateScreen();
    }
};

window.buyBiz = function(id) {
    const b = BIZ_DATA.find(biz => biz.id === id);
    if (!b) return;

    const count = user.bizCount[id] || 0;
    const priceNow = Math.floor(b.price * Math.pow(1.15, count));

    if (user.coins >= priceNow) {
        user.coins -= priceNow;
        user.bizCount[id] = count + 1;
        recalcPassive();
        updateScreen();
    }
};

window.tradeCoin = function(id, type) {
    const coin = CRYPTO_DATA.find(c => c.id === id);
    if (!coin) return;

    if (type === 'buy' && user.coins >= coin.price) {
        user.coins -= coin.price;
        user.cryptoOwned[id] = (user.cryptoOwned[id] || 0) + 1;
    } else if (type === 'sell' && (user.cryptoOwned[id] || 0) > 0) {
        user.cryptoOwned[id]--;
        user.coins += coin.price;
    }
    updateScreen();
};

function updateScreen() {
    // Хедер данные
    document.getElementById('hud-name').innerText = user.username;
    document.getElementById('hud-level').innerText = user.level;
    document.getElementById('stat-click').innerText = user.clickPower;
    document.getElementById('hud-ps').innerText = user.passiveIncome.toLocaleString();
    document.getElementById('hud-balance').innerText = Math.floor(user.coins).toLocaleString();

    // Шкала левела
    let targetCost = getCostForLevel(user.level);
    document.getElementById('progress-digits').innerText = `${Math.floor(user.coins).toLocaleString()} / ${targetCost.toLocaleString()}`;
    let proc = (user.coins / targetCost) * 100;
    document.getElementById('progress-fill').style.width = Math.min(proc, 100) + '%';

    // Буст кнопка клика
    document.getElementById('click-power-view').innerText = user.clickPower;
    document.getElementById('click-upgrade-cost').innerText = user.clickCost.toLocaleString();
    document.getElementById('upgrade-click-btn').disabled = (user.coins < user.clickCost || user.clickPower >= 999);
    if (user.clickPower >= 999) {
        document.getElementById('upgrade-click-btn').querySelector('.boost-name').innerText = "Клик Максимизирован!";
    }

    // Проверка ограничений на вкладки меню
    const marketBtn = document.getElementById('nav-market-btn');
    marketBtn.disabled = user.level < 3;
    if (user.level >= 3) marketBtn.querySelector('.nav-text').innerText = "Рынок";

    const ratingBtn = document.getElementById('nav-rating-btn');
    ratingBtn.disabled = user.level < 7;
    if (user.level >= 7) ratingBtn.querySelector('.nav-text').innerText = "Рейтинг";

    // Апдейт кнопок рынка недвижимости
    VILLAS_DATA.forEach(v => {
        const btn = document.getElementById(`btn-re-${v.id}`);
        if (btn) {
            if (user.villasOwned.includes(v.id)) {
                btn.innerText = "Куплено";
                btn.disabled = true;
            } else {
                btn.disabled = user.coins < v.price;
            }
        }
    });

    // Апдейт цен бизнеса
    BIZ_DATA.forEach(b => {
        const count = user.bizCount[b.id] || 0;
        const priceNow = Math.floor(b.price * Math.pow(1.15, count));
        const priceLabel = document.getElementById(`price-biz-${b.id}`);
        const countLabel = document.getElementById(`count-biz-${b.id}`);
        const btn = document.getElementById(`btn-biz-${b.id}`);

        if (priceLabel) priceLabel.innerText = priceNow.toLocaleString() + " GC";
        if (countLabel) countLabel.innerText = count;
        if (btn) btn.disabled = user.coins < priceNow;
    });

    // Апдейт кошельков крипты
    CRYPTO_DATA.forEach(c => {
        const label = document.getElementById(`cr-owned-${c.id}`);
        if (label) label.innerText = user.cryptoOwned[c.id] || 0;
    });

    renderRatingTable();
}

function renderRatingTable() {
    const box = document.getElementById('rating-rows');
    if (!box) return;

    // Глобальные боты-конкуренты
    const leaders = [
        { name: "HamsterCEO", coins: 800000000 },
        { name: "CryptoTitan", coins: 390000000 },
        { name: "SatoshiPro", coins: 95000000 },
        { name: user.username + " (Вы)", coins: user.coins, me: true },
        { name: "TapLover", coins: 4000000 },
        { name: "Pavel_D", coins: 880000 }
    ];

    leaders.sort((a, b) => b.coins - a.coins);
    box.innerHTML = '';
    
    leaders.forEach((l, i) => {
        const tr = document.createElement('tr');
        if (l.me) tr.className = 'my-row';
        tr.innerHTML = `
            <td>#${i + 1}</td>
            <td>${l.name}</td>
            <td>${Math.floor(l.coins).toLocaleString()} GC</td>
        `;
        box.appendChild(tr);
    });
}

function initDOM() {
    // Вход в сеть
    document.getElementById('login-btn').addEventListener('click', () => {
        const name = document.getElementById('username-input').value.trim();
        if (name.length >= 3) {
            user.username = name;
            saveProfile();
            document.getElementById('auth-modal').style.display = 'none';
            runGameLoop();
        } else {
            alert('Слишком короткое имя!');
        }
    });

    // Механика главного клика
    const trigger = document.getElementById('main-tap-btn');
    trigger.addEventListener('click', (e) => {
        user.coins += user.clickPower;
        processLevelLogic();
        updateScreen();
        popNumbers(e.clientX, e.clientY, `+${user.clickPower}`);
    });

    // Улучшение силы клика
    document.getElementById('upgrade-click-btn').addEventListener('click', () => {
        if (user.coins >= user.clickCost && user.clickPower < 999) {
            user.coins -= user.clickCost;
            user.clickPower++;
            user.clickCost = Math.floor(user.clickCost * 1.6);
            updateScreen();
        }
    });

    // Нижняя навигация
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (item.disabled) return;
            navItems.forEach(i => i.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
            
            item.classList.add('active');
            document.getElementById(item.dataset.tab).classList.add('active');
        });
    });

    // Внутренние вкладки рынка
    const subTabs = document.querySelectorAll('.market-sub-btn');
    subTabs.forEach(st => {
        st.addEventListener('click', () => {
            subTabs.forEach(s => s.classList.remove('active'));
            document.querySelectorAll('.market-pane').forEach(mp => mp.classList.remove('active'));
            
            st.classList.add('active');
            document.getElementById(st.dataset.sub).classList.add('active');
        });
    });
}

// Эффект всплывающего урона/монет при клике
function popNumbers(x, y, str) {
    const pop = document.createElement('span');
    pop.className = 'tap-pop';
    pop.innerText = str;
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 600);
}