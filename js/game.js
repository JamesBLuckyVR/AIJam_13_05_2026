const Game = (() => {
  // ── Round lifecycle ───────────────────────────────────────────────────────

  function startRound(isQuickDraw) {
    const betInput = document.getElementById('bet-input');
    const bet = parseFloat(betInput.value);

    if (!bet || bet < (GameState.config.wallet.minBet || 1)) {
      UI.showNotice('Enter a valid wager to begin!', 'warning');
      return;
    }
    if (bet > GameState.wallet) {
      UI.showNotice('Not enough gold in your wallet!', 'warning');
      return;
    }

    // Lock in bet and deduct immediately
    GameState.currentBet = bet;
    GameState.roundEarnings = 0;
    GameState.sideQuestEarnings = 0;
    GameState.totalSideQuestEarnings = 0;
    GameState.drawnCount = 0;
    GameState.positiveDrawnCount = 0;
    GameState.isQuickDraw = !!isQuickDraw;

    Wallet.deductBet(bet);

    GameState.mainDeck = Deck.buildMainDeck();

    UI.showScreen('game');
    UI.updateHUD();

    if (isQuickDraw) {
      const qdCount = parseInt(document.getElementById('quickdraw-count').value, 10)
        || GameState.config.quickDraw.defaultDrawCount;
      GameState.quickDrawCount = Math.max(
        GameState.config.quickDraw.minDrawCount,
        Math.min(GameState.config.quickDraw.maxDrawCount, qdCount)
      );
      GameState.phase = 'QUEST_ACTIVE';
      QuickDraw.start(GameState.quickDrawCount);
    } else {
      GameState.phase = 'QUEST_ACTIVE';
      drawNextCard();
    }
  }

  function drawNextCard() {
    if (GameState.mainDeck.length === 0) {
      cashOut();
      return;
    }

    const card = Deck.drawCard(GameState.mainDeck);
    GameState.currentCard = card;
    GameState.drawnCount++;
    GameState.phase = 'CARD_DRAWN';

    UI.clearCardArea('card-area');
    UI.showActions(false);
    UI.updateHUD();

    UI.animateCardDeal('deck-visual', 'card-area', () => {
      const canvas = Card.create(card, () => onCardRevealed(card), () => UI.disableCashOut());
      UI.setCardArea(canvas, 'card-area', true);
      UI.showActions(true);
      if (GameState.drawnCount === 1) UI.disableCashOut();
    });
  }

  function onCardRevealed(card) {
    GameState.phase = 'CARD_REVEALED';
    UI.showActions(false);

    if (card.type === 'positive') {
      const gained = GameState.currentBet * card.multiplier;
      GameState.roundEarnings += gained;
      GameState.positiveDrawnCount++;
      UI.updateHUD();
      UI.showNotice(`${card.multiplier}× — ${card.name}!`, 'positive');
      setTimeout(() => {
        UI.clearCardArea('card-area');
        GameState.phase = 'QUEST_ACTIVE';
        drawNextCard();
      }, GameState.config.card.postRevealDelayMs);

    } else if (card.type === 'negative') {
      UI.showNotice(`${card.name}! Your quest has ended!`, 'negative');
      setTimeout(() => endLoss(), 900);

    } else if (card.type === 'sidequest') {
      UI.showNotice('A Side Quest appears!', 'info');
      setTimeout(() => SideQuest.start(), 600);
    }
  }

  // ── Outcomes ──────────────────────────────────────────────────────────────

  function cashOut() {
    GameState.phase = 'CASH_OUT';
    Wallet.addWinnings(GameState.currentBet + GameState.roundEarnings + GameState.totalSideQuestEarnings);
    UI.showWinScreen(GameState.roundEarnings, GameState.currentBet, GameState.totalSideQuestEarnings);
  }

  function endLoss() {
    GameState.phase = 'LOSS';
    // Bet was already deducted at round start; nothing more to deduct
    UI.showLossScreen(GameState.currentBet);
  }

  function resetToIdle() {
    QuickDraw.stop();
    GameState.phase = 'IDLE';
    GameState.currentCard = null;
    GameState.roundEarnings = 0;
    GameState.sideQuestEarnings = 0;
    UI.clearCardArea('card-area');
    UI.clearCardArea('sq-card-area');
    UI.showScreen('idle');
    UI.updateIdleWallet();
    if (window.fadeBgMusic) fadeBgMusic(0.5, 1200);
  }

  // ── Rebet ─────────────────────────────────────────────────────────────────

  function rebet() {
    const bet = GameState.currentBet;
    const isQD = GameState.isQuickDraw;
    const qdCount = GameState.quickDrawCount;

    if (!bet || bet > GameState.wallet) {
      UI.showNotice('Not enough gold to rebet!', 'warning');
      resetToIdle();
      return;
    }

    const betInput = document.getElementById('bet-input');
    if (betInput) betInput.value = bet;
    if (isQD) {
      const qdInput = document.getElementById('quickdraw-count');
      if (qdInput) qdInput.value = qdCount;
    }

    if (window.fadeBgMusic) fadeBgMusic(0.5, 1200);
    startRound(isQD);
  }

  // ── Button handlers (called from HTML) ───────────────────────────────────

  function onFlipButton() {
    const canvas = document.getElementById('card-area').querySelector('.card-canvas');
    if (canvas && canvas._flip) canvas._flip(false);
  }

  function onCashOutButton() {
    if (GameState.phase !== 'CARD_DRAWN') return;
    cashOut();
  }

  return { startRound, drawNextCard, onCardRevealed, cashOut, endLoss, resetToIdle, rebet, onFlipButton, onCashOutButton };
})();
