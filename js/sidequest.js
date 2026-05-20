const SideQuest = (() => {
  function setBonusBg(visible) {
    const el = document.getElementById('bg-bonus');
    if (el) el.style.opacity = visible ? '1' : '0';
  }

  function start() {
    GameState.phase = 'SIDE_QUEST';
    GameState.sideQuestEarnings = 0;
    GameState.sideQuestDeck = Deck.buildSideQuestDeck();

    setBonusBg(true);
    UI.showSideQuestBanner(() => {
      UI.showScreen('sidequest');
      UI.updateSideQuestHUD();
      drawNext();
    });
  }

  function drawNext() {
    if (GameState.sideQuestDeck.length === 0) {
      completeQuest();
      return;
    }

    const card = Deck.drawCard(GameState.sideQuestDeck);
    GameState.currentCard = card;
    GameState.isSideQuestCard = true;

    UI.clearCardArea('sq-card-area');
    UI.showSideQuestActions(false);
    UI.updateSideQuestHUD();

    UI.animateCardDeal('sq-deck-visual', 'sq-card-area', () => {
      const canvas = Card.create(card, onReveal, () => UI.disableCompleteQuest());
      UI.setCardArea(canvas, 'sq-card-area', true);
      UI.showSideQuestActions(true);
    });
  }

  function onReveal() {
    const card = GameState.currentCard;
    UI.showSideQuestActions(false);

    if (card.type === 'positive') {
      GameState.sideQuestEarnings += GameState.currentBet * card.multiplier;
      UI.updateSideQuestHUD();
      UI.showNotice(`+${UI.fmt(GameState.currentBet * card.multiplier)} — ${card.name}!`, 'positive');
      setTimeout(() => {
        UI.clearCardArea('sq-card-area');
        drawNext();
      }, GameState.config.card.postRevealDelayMs);
    } else {
      // Soft loss — side quest earnings wiped, return to main quest
      UI.showNotice(`${card.name}! Side Quest failed — returning to Main Quest.`, 'negative');
      GameState.sideQuestEarnings = 0;
      setTimeout(() => {
        returnToMain();
      }, 1800);
    }
  }

  function completeQuest() {
    const bonus = GameState.sideQuestEarnings;
    GameState.totalSideQuestEarnings += bonus;
    GameState.sideQuestEarnings = 0;
    UI.showNotice(`Side Quest complete! +${UI.fmt(bonus)} added to earnings.`, 'positive');
    returnToMain();
  }

  function returnToMain() {
    GameState.isSideQuestCard = false;
    GameState.phase = 'QUEST_ACTIVE';
    setBonusBg(false);
    UI.showScreen('game');
    UI.updateHUD();
    Game.drawNextCard();
  }

  // Called by the Complete Quest button
  function onCompleteQuestButton() {
    UI.showSideQuestActions(false);
    completeQuest();
  }

  return { start, onCompleteQuestButton };
})();
