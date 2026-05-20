const QuickDraw = (() => {
  let _running = false;
  let _remaining = 0;
  let _timeout = null;

  function start(count) {
    _running = true;
    _remaining = count;
    drawNext();
  }

  function stop() {
    _running = false;
    if (_timeout) { clearTimeout(_timeout); _timeout = null; }
  }

  function drawNext() {
    if (!_running) return;
    if (_remaining <= 0) {
      // Auto cash out
      stop();
      Game.cashOut();
      return;
    }
    if (GameState.mainDeck.length === 0) {
      stop();
      Game.cashOut();
      return;
    }

    _remaining--;

    const card = Deck.drawCard(GameState.mainDeck);
    GameState.currentCard = card;
    GameState.drawnCount++;
    GameState.phase = 'CARD_DRAWN';

    const canvas = Card.create(card, () => onReveal(card));
    UI.setCardArea(canvas, 'card-area');
    UI.showActions(false);
    UI.updateHUD();

    // Auto flip after a brief moment for the card to appear
    _timeout = setTimeout(() => {
      canvas._flip(true);
    }, 300);
  }

  function onReveal(card) {
    GameState.phase = 'CARD_REVEALED';

    if (card.type === 'negative') {
      stop();
      UI.showNotice(`${card.name}! Quest failed!`, 'negative');
      setTimeout(() => Game.endLoss(), 900);
      return;
    }

    if (card.type === 'positive') {
      GameState.roundEarnings += GameState.currentBet * card.multiplier;
      GameState.positiveDrawnCount++;
      UI.updateHUD();
      UI.showNotice(`${card.multiplier}× — ${card.name}!`, 'positive');
    }

    if (card.type === 'sidequest') {
      // Pause quick draw and enter the side quest; drawNext() resumes on return
      stop();
      UI.showNotice('A Side Quest appears!', 'info');
      setTimeout(() => SideQuest.start(), 600);
      return;
    }

    _timeout = setTimeout(() => {
      GameState.phase = 'QUEST_ACTIVE';
      UI.clearCardArea('card-area');
      drawNext();
    }, GameState.config.quickDraw.cardRevealDelayMs);
  }

  function resume() {
    _running = true;
    drawNext();
  }

  function hasRemaining() {
    return _remaining > 0;
  }

  return { start, stop, resume, hasRemaining };
})();
