function setCookie(name, value, days = 365) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}
function getCookie(name) {
    return document.cookie.split('; ').reduce((r, v) => {
        const parts = v.split('=');
        return parts[0] === encodeURIComponent(name) ? decodeURIComponent(parts[1]) : r;
    }, '');
}

const SUIT_HEARTS = '\u2665';
const SUIT_DIAMONDS = '\u2666';
const SUIT_SPADES = '\u2660';
const SUIT_CLUBS = '\u2663';
const CARD_BACK = '\u{1F0A0}';

const DEFAULT_SETTINGS = {
    theme: 'classic',
    accent: 100,
    reducedMotion: false,
    compact: false,
    keepBet: true,
    showCardCount: true,
    fastDealer: false,
    confirmDeal: false
};
let settings = { ...DEFAULT_SETTINGS };

function loadSettings() {
    try {
        const raw = getCookie('blackjack_settings');
        if (raw) settings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch (e) { settings = { ...DEFAULT_SETTINGS }; }
}
function saveSettings() {
    setCookie('blackjack_settings', JSON.stringify(settings));
}
function applySettings() {
    document.body.setAttribute('data-theme', settings.theme);
    document.documentElement.style.setProperty('--accent-strength', settings.accent / 100);
    document.body.classList.toggle('reduced-motion', settings.reducedMotion);
    document.body.classList.toggle('compact', settings.compact);

    const themeSel = document.getElementById('themeSelect');
    const accentRange = document.getElementById('accentRange');
    const motionToggle = document.getElementById('motionToggle');
    const compactToggle = document.getElementById('compactToggle');
    const keepBetToggle = document.getElementById('keepBetToggle');
    const cardCountToggle = document.getElementById('cardCountToggle');
    const fastDealerToggle = document.getElementById('fastDealerToggle');
    const confirmDealToggle = document.getElementById('confirmDealToggle');

    if (themeSel) themeSel.value = settings.theme;
    if (accentRange) accentRange.value = settings.accent;
    if (motionToggle) motionToggle.checked = settings.reducedMotion;
    if (compactToggle) compactToggle.checked = settings.compact;
    if (keepBetToggle) keepBetToggle.checked = settings.keepBet;
    if (cardCountToggle) cardCountToggle.checked = settings.showCardCount;
    if (fastDealerToggle) fastDealerToggle.checked = settings.fastDealer;
    if (confirmDealToggle) confirmDealToggle.checked = settings.confirmDeal;
}

const INITIAL_BALANCE = 1000;
const DECKS = 6;
const RESHUFFLE_PENETRATION = 0.75;

let balance = INITIAL_BALANCE;
let currentBet = 0;
let lastBet = 0;
let insuranceBet = 0;
let insuranceOffered = false;

let shoe = [];
let cutCard = 0;

let dealerCards = [];
let dealerRevealed = false;

let playerHands = [];
let activeHandIndex = 0;

let gameActive = false;
let phase = 'betting';

const balanceSpan = document.getElementById('balanceValue');
const betSpan = document.getElementById('betAmount');
const dealerScoreSpan = document.getElementById('dealerScore');
const dealerCardCount = document.getElementById('dealerCardCount');
const dealerContainer = document.getElementById('dealerHandContainer');
const playerScoreSpan = document.getElementById('playerScore');
const playerCardCount = document.getElementById('playerCardCount');
const playerContainer = document.getElementById('playerHandContainer');
const splitHandContainer = document.getElementById('splitHandContainer');
const splitHandCards = document.getElementById('splitHandCards');
const splitScoreSpan = document.getElementById('splitScore');
const splitCardCount = document.getElementById('splitCardCount');
const resultBox = document.getElementById('resultBox');
const hitBtn = document.getElementById('hitActionBtn');
const standBtn = document.getElementById('standActionBtn');
const doubleBtn = document.getElementById('doubleActionBtn');
const splitBtn = document.getElementById('splitActionBtn');
const insuranceBtn = document.getElementById('insuranceBtn');
const newRoundBtn = document.getElementById('newRoundBtn');
const dealBtn = document.getElementById('dealGameBtn');
const clearBetBtn = document.getElementById('clearBetBtn');
const gameStateLabel = document.getElementById('gameStateLabel');
const chipElements = document.querySelectorAll('.chip');
const openSettingsBtn = document.getElementById('openSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const settingsOverlay = document.getElementById('settingsOverlay');

const suits = [SUIT_HEARTS, SUIT_DIAMONDS, SUIT_SPADES, SUIT_CLUBS];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function buildShoe() {
    shoe = [];
    for (let d = 0; d < DECKS; d++) {
        for (const suit of suits) {
            for (const rank of ranks) shoe.push({ rank, suit });
        }
    }
    shuffle(shoe);
    cutCard = Math.floor(shoe.length * RESHUFFLE_PENETRATION);
}
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
function drawCard() {
    if (shoe.length === 0 || shoe.length <= cutCard) buildShoe();
    return shoe.pop();
}

function cardValue(card) {
    if (card.rank === 'A') return 11;
    if (['K', 'Q', 'J', '10'].includes(card.rank)) return 10;
    return parseInt(card.rank, 10);
}
function handTotal(cards) {
    let total = 0, aces = 0;
    for (const c of cards) {
        total += cardValue(c);
        if (c.rank === 'A') aces++;
    }
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
}
function isBlackjack(cards) { return cards.length === 2 && handTotal(cards) === 21; }
function isBust(cards) { return handTotal(cards) > 21; }

function renderCard(card, hidden = false) {
    const div = document.createElement('div');
    div.className = 'card';
    if (hidden) {
        div.classList.add('card-back');
        div.innerHTML = `<div class="card-back-symbol">${CARD_BACK}</div>`;
        return div;
    }
    const isRed = card.suit === SUIT_HEARTS || card.suit === SUIT_DIAMONDS;
    div.setAttribute('data-suit', card.suit);
    div.innerHTML = `
        <div class="corner corner-top">${card.rank}<br>${card.suit}</div>
        <div class="card-suit-large">${card.suit}</div>
        <div class="corner corner-bottom">${card.rank}<br>${card.suit}</div>
    `;
    if (isRed) div.style.color = '#c33';
    return div;
}
function renderHand(container, cards, hiddenSecond = false) {
    container.innerHTML = '';
    cards.forEach((c, i) => container.appendChild(renderCard(c, hiddenSecond && i === 1)));
}

function updateChipAffordability() {
    chipElements.forEach(chip => {
        const val = parseInt(chip.getAttribute('data-bet'), 10);
        const wouldExceed = (currentBet + val) > balance;
        const disabled = gameActive || wouldExceed;
        chip.disabled = disabled;
        chip.style.opacity = disabled ? '0.35' : '1';
        chip.classList.toggle('active-chip', val === currentBet && !gameActive && balance >= currentBet);
    });
}

function ensureBetIsAffordable() {
    if (!gameActive && currentBet > balance) {
        currentBet = 0;
        setStatus('Bet cleared: not enough chips.', 'lose-message');
        setTimeout(() => { if (!gameActive && currentBet === 0) setStatus(''); }, 1400);
    }
}

function updateUI() {
    ensureBetIsAffordable();

    balanceSpan.innerText = Math.floor(balance);
    betSpan.innerText = currentBet;

    renderHand(dealerContainer, dealerCards, !dealerRevealed && gameActive);
    if (dealerRevealed || !gameActive) {
        dealerScoreSpan.innerText = handTotal(dealerCards);
    } else if (dealerCards.length > 0) {
        dealerScoreSpan.innerText = handTotal([dealerCards[0]]);
    } else {
        dealerScoreSpan.innerText = '?';
    }
    dealerCardCount.innerText = settings.showCardCount
        ? `${dealerCards.length} card${dealerCards.length !== 1 ? 's' : ''}` : '';

    const mainHand = playerHands[0];
    if (mainHand) {
        renderHand(playerContainer, mainHand.cards);
        playerScoreSpan.innerText = handTotal(mainHand.cards);
        playerCardCount.innerText = settings.showCardCount
            ? `${mainHand.cards.length} card${mainHand.cards.length !== 1 ? 's' : ''}` : '';
    } else {
        playerContainer.innerHTML = '';
        playerScoreSpan.innerText = '0';
        playerCardCount.innerText = '';
    }

    if (playerHands.length > 1) {
        splitHandContainer.classList.remove('hidden-control');
        const splitHand = playerHands[1];
        renderHand(splitHandCards, splitHand.cards);
        splitScoreSpan.innerText = handTotal(splitHand.cards);
        splitCardCount.innerText = settings.showCardCount
            ? `${splitHand.cards.length} card${splitHand.cards.length !== 1 ? 's' : ''}` : '';
    } else {
        splitHandContainer.classList.add('hidden-control');
    }

    updateChipAffordability();

    dealBtn.disabled = gameActive || currentBet <= 0 || balance < currentBet;
    clearBetBtn.disabled = gameActive;

    if (phase === 'player') {
        const hand = playerHands[activeHandIndex];
        hitBtn.style.display = 'inline-block';
        standBtn.style.display = 'inline-block';
        const canDouble = hand.cards.length === 2 && !hand.isSplitAce && balance >= hand.bet;
        doubleBtn.style.display = canDouble ? 'inline-block' : 'none';
        const canSplit = playerHands.length < 4 && hand.cards.length === 2 &&
            cardValue(hand.cards[0]) === cardValue(hand.cards[1]) && balance >= hand.bet;
        splitBtn.style.display = canSplit ? 'inline-block' : 'none';
        insuranceBtn.style.display = 'none';
        newRoundBtn.style.display = 'none';
        dealBtn.style.display = 'none';
        clearBetBtn.style.display = 'none';
    } else if (phase === 'insurance') {
        hitBtn.style.display = 'none';
        standBtn.style.display = 'inline-block';
        standBtn.innerText = 'No insurance';
        doubleBtn.style.display = 'none';
        splitBtn.style.display = 'none';
        insuranceBtn.style.display = 'inline-block';
        insuranceBtn.disabled = balance < Math.floor(currentBet / 2);
        newRoundBtn.style.display = 'none';
        dealBtn.style.display = 'none';
        clearBetBtn.style.display = 'none';
    } else if (phase === 'settled') {
        hitBtn.style.display = 'none';
        standBtn.style.display = 'none';
        doubleBtn.style.display = 'none';
        splitBtn.style.display = 'none';
        insuranceBtn.style.display = 'none';
        newRoundBtn.style.display = 'inline-block';
        dealBtn.style.display = 'none';
        clearBetBtn.style.display = 'none';
    } else {
        hitBtn.style.display = 'none';
        standBtn.style.display = 'none';
        doubleBtn.style.display = 'none';
        splitBtn.style.display = 'none';
        insuranceBtn.style.display = 'none';
        newRoundBtn.style.display = 'none';
        dealBtn.style.display = 'inline-block';
        clearBetBtn.style.display = 'inline-block';
    }
    if (phase !== 'insurance') standBtn.innerText = 'Stand';
}

function setStatus(text, type = '') {
    resultBox.innerHTML = text ? `<div class="result-message ${type}">${text}</div>` : '';
}
function setGameState(label, color) {
    gameStateLabel.innerText = label;
    gameStateLabel.style.color = color;
}

function saveBalance() { setCookie('blackjack_balance', Math.floor(balance)); }
function loadBalance() {
    const saved = getCookie('blackjack_balance');
    const parsed = parseInt(saved, 10);
    if (!isNaN(parsed) && parsed > 0) {
        balance = parsed;
    } else {
        balance = INITIAL_BALANCE;
        saveBalance();
    }
}

function setBet(amount) {
    if (gameActive) return;

    if (amount === currentBet) {
        currentBet = 0;
    } else if (currentBet + amount <= balance) {
        currentBet += amount;
    } else {
        setStatus('Not enough chips for that bet!', 'lose-message');
        setTimeout(() => { if (!gameActive) setStatus(''); }, 1200);
        return;
    }
    lastBet = currentBet;
    saveLastBet();
    updateUI();
}
function clearBet() {
    if (!gameActive) {
        currentBet = 0;
        lastBet = 0;
        saveLastBet();
        updateUI();
    }
}
function saveLastBet() { setCookie('blackjack_lastbet', lastBet); }
function loadLastBet() {
    const saved = parseInt(getCookie('blackjack_lastbet'), 10);
    if (!isNaN(saved) && saved > 0) lastBet = saved;
}

function startRound() {
    if (gameActive || currentBet <= 0 || balance < currentBet) return;

    if (settings.confirmDeal) {
        const ok = window.confirm(`Deal for $${currentBet}?`);
        if (!ok) return;
    }

    balance -= currentBet;
    saveBalance();

    gameActive = true;
    dealerRevealed = false;
    insuranceBet = 0;
    insuranceOffered = false;

    playerHands = [{ cards: [], bet: currentBet, isDone: false, isSplitAce: false, isDoubled: false, isSurrendered: false }];
    activeHandIndex = 0;
    dealerCards = [];

    playerHands[0].cards.push(drawCard());
    dealerCards.push(drawCard());
    playerHands[0].cards.push(drawCard());
    dealerCards.push(drawCard());

    setStatus('');
    updateUI();

    const dealerUp = dealerCards[0];
    if (dealerUp.rank === 'A' && balance >= Math.floor(currentBet / 2)) {
        phase = 'insurance';
        insuranceOffered = true;
        setGameState('Insurance?', '#ffd966');
        setStatus('Dealer shows an Ace. Insurance? Pays 2:1.', 'push-message');
        updateUI();
        return;
    }
    proceedAfterInsurance();
}

function proceedAfterInsurance() {
    const playerBJ = isBlackjack(playerHands[0].cards);
    const dealerUp = dealerCards[0];
    const dealerPeek = dealerUp.rank === 'A' || cardValue(dealerUp) === 10;
    const dealerBJ = isBlackjack(dealerCards);

    if (dealerPeek && dealerBJ) {
        dealerRevealed = true;
        if (playerBJ) settlePush(playerHands[0], 'Push! Both have Blackjack.');
        else settleLose(playerHands[0], 'Dealer has Blackjack.');
        if (insuranceBet > 0) {
            balance += insuranceBet * 3;
            setStatus((resultBox.innerText || '') + ` Insurance pays +$${insuranceBet * 2}.`, 'win-message');
            saveBalance();
        }
        finishRound();
        return;
    }

    if (playerBJ) {
        dealerRevealed = true;
        settleWin(playerHands[0], 'Blackjack! Pays 3:2.', 1.5);
        finishRound();
        return;
    }

    phase = 'player';
    setGameState('In play', '#ffd966');
    updateUI();
}

function playerHit() {
    if (phase !== 'player') return;
    const hand = playerHands[activeHandIndex];
    hand.cards.push(drawCard());
    updateUI();
    if (isBust(hand.cards)) { hand.isDone = true; advanceHand(); }
    else if (handTotal(hand.cards) === 21) { hand.isDone = true; advanceHand(); }
}
function playerStand() {
    if (phase !== 'player') return;
    const hand = playerHands[activeHandIndex];
    hand.isDone = true;
    advanceHand();
}
function playerDouble() {
    if (phase !== 'player') return;
    const hand = playerHands[activeHandIndex];
    if (hand.cards.length !== 2 || hand.isSplitAce) return;
    if (balance < hand.bet) return;
    balance -= hand.bet;
    saveBalance();
    hand.bet *= 2;
    hand.isDoubled = true;
    hand.cards.push(drawCard());
    hand.isDone = true;
    updateUI();
    advanceHand();
}
function playerSplit() {
    if (phase !== 'player') return;
    const hand = playerHands[activeHandIndex];
    if (hand.cards.length !== 2) return;
    if (cardValue(hand.cards[0]) !== cardValue(hand.cards[1])) return;
    if (playerHands.length >= 4) return;
    if (balance < hand.bet) return;

    balance -= hand.bet;
    saveBalance();

    const isAces = hand.cards[0].rank === 'A';
    const movedCard = hand.cards.pop();
    const newHand = {
        cards: [movedCard, drawCard()],
        bet: hand.bet,
        isDone: false,
        isSplitAce: isAces,
        isDoubled: false,
        isSurrendered: false
    };
    hand.cards.push(drawCard());
    hand.isSplitAce = isAces;
    playerHands.splice(activeHandIndex + 1, 0, newHand);

    if (isAces) { hand.isDone = true; newHand.isDone = true; advanceHand(); }
    else updateUI();
}
function advanceHand() {
    let next = activeHandIndex + 1;
    while (next < playerHands.length && playerHands[next].isDone) next++;
    if (next < playerHands.length) {
        activeHandIndex = next;
        updateUI();
    } else {
        phase = 'dealer';
        dealerTurn();
    }
}

function dealerTurn() {
    dealerRevealed = true;
    updateUI();

    const anyLive = playerHands.some(h => !isBust(h.cards) && !h.isSurrendered);
    if (!anyLive) { settleAll(); return; }

    const interval = setInterval(() => {
        const total = handTotal(dealerCards);
        if (total < 17) {
            dealerCards.push(drawCard());
            updateUI();
        } else {
            clearInterval(interval);
            settleAll();
        }
    }, settings.fastDealer ? 140 : 380);
}

function settleWin(hand, message, multiplier = 1) {
    const payout = Math.floor(hand.bet * multiplier);
    balance += hand.bet + payout;
    hand.result = 'win';
    saveBalance();
    return message + ` +$${payout}`;
}
function settleLose(hand, message) {
    hand.result = 'lose';
    return message + ` -$${hand.bet}`;
}
function settlePush(hand, message) {
    balance += hand.bet;
    hand.result = 'push';
    saveBalance();
    return message;
}
function settleAll() {
    const dealerTotal = handTotal(dealerCards);
    const dealerBust = dealerTotal > 21;
    const dealerBJ = isBlackjack(dealerCards);
    let messages = [];
    let netWin = 0;

    playerHands.forEach((hand, idx) => {
        if (hand.isSurrendered) {
            messages.push(`Hand ${idx + 1}: Surrendered. -$${Math.floor(hand.bet / 2)}`);
            return;
        }
        const playerTotal = handTotal(hand.cards);
        if (isBust(hand.cards)) messages.push(settleLose(hand, `Hand ${idx + 1}: Bust.`));
        else if (dealerBust) messages.push(settleWin(hand, `Hand ${idx + 1}: Dealer busts!`));
        else if (dealerBJ) messages.push(settleLose(hand, `Hand ${idx + 1}: Dealer Blackjack.`));
        else if (playerTotal > dealerTotal) messages.push(settleWin(hand, `Hand ${idx + 1}: You win ${playerTotal} vs ${dealerTotal}.`));
        else if (playerTotal < dealerTotal) messages.push(settleLose(hand, `Hand ${idx + 1}: Dealer wins ${dealerTotal} vs ${playerTotal}.`));
        else messages.push(settlePush(hand, `Hand ${idx + 1}: Push at ${playerTotal}.`));
    });

    const type = netWin > 0 ? 'win-message' : (netWin < 0 ? 'lose-message' : 'push-message');
    setStatus(messages.join(' '), type);
    finishRound();
}
function finishRound() {
    phase = 'settled';
    gameActive = false;
    dealerRevealed = true;
    setGameState('Round over', '#ffaa66');
    updateUI();
    saveBalance();
}

function takeInsurance() {
    if (phase !== 'insurance') return;
    const cost = Math.floor(currentBet / 2);
    if (balance < cost) return;
    balance -= cost;
    insuranceBet = cost;
    saveBalance();
    setStatus('Insurance taken.', 'push-message');
    proceedAfterInsurance();
}
function declineInsurance() {
    if (phase !== 'insurance') return;
    insuranceBet = 0;
    proceedAfterInsurance();
}

function newRound() {
    if (gameActive) return;
    playerHands = [];
    dealerCards = [];
    insuranceBet = 0;
    insuranceOffered = false;
    activeHandIndex = 0;
    phase = 'betting';
    dealerRevealed = false;
    setStatus('');
    setGameState('Ready', '#9aff9e');

    if (settings.keepBet && lastBet > 0 && balance >= lastBet) {
        currentBet = lastBet;
    } else {
        currentBet = 0;
    }
    updateUI();
    saveBalance();
}

function openSettings() {
    settingsOverlay.classList.remove('hidden-control');
}
function closeSettings() {
    settingsOverlay.classList.add('hidden-control');
}

chipElements.forEach(chip => {
    chip.addEventListener('click', () => setBet(parseInt(chip.getAttribute('data-bet'), 10)));
});
clearBetBtn.addEventListener('click', clearBet);
dealBtn.addEventListener('click', startRound);
hitBtn.addEventListener('click', playerHit);
doubleBtn.addEventListener('click', playerDouble);
splitBtn.addEventListener('click', playerSplit);
insuranceBtn.addEventListener('click', takeInsurance);
newRoundBtn.addEventListener('click', newRound);

standBtn.addEventListener('click', () => {
    if (phase === 'insurance') declineInsurance();
    else playerStand();
});

openSettingsBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);
settingsOverlay.addEventListener('click', (e) => {
    if (e.target === settingsOverlay) closeSettings();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsOverlay.classList.contains('hidden-control')) closeSettings();
});

document.getElementById('themeSelect').addEventListener('change', (e) => {
    settings.theme = e.target.value;
    saveSettings();
    applySettings();
});
document.getElementById('accentRange').addEventListener('input', (e) => {
    settings.accent = parseInt(e.target.value, 10);
    document.documentElement.style.setProperty('--accent-strength', settings.accent / 100);
});
document.getElementById('accentRange').addEventListener('change', () => {
    saveSettings();
    applySettings();
});
document.getElementById('motionToggle').addEventListener('change', (e) => {
    settings.reducedMotion = e.target.checked;
    saveSettings();
    applySettings();
});
document.getElementById('compactToggle').addEventListener('change', (e) => {
    settings.compact = e.target.checked;
    saveSettings();
    applySettings();
});
document.getElementById('keepBetToggle').addEventListener('change', (e) => {
    settings.keepBet = e.target.checked;
    saveSettings();
});
document.getElementById('cardCountToggle').addEventListener('change', (e) => {
    settings.showCardCount = e.target.checked;
    saveSettings();
    updateUI();
});
document.getElementById('fastDealerToggle').addEventListener('change', (e) => {
    settings.fastDealer = e.target.checked;
    saveSettings();
});
document.getElementById('confirmDealToggle').addEventListener('change', (e) => {
    settings.confirmDeal = e.target.checked;
    saveSettings();
});

loadSettings();
loadBalance();
loadLastBet();
buildShoe();
applySettings();
phase = 'betting';

if (settings.keepBet && lastBet > 0 && balance >= lastBet) {
    currentBet = lastBet;
}

setGameState('Ready', '#9aff9e');
updateUI();
