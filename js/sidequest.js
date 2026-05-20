const SideQuest = (() => {
  // ── Sparkle effect ──────────────────────────────────────────────────────
  let _sparkleInterval = null;

  const SPARKLE_COLORS = [
    '#f472b6', '#fb7bc8', '#ff5eb8', '#ff8fd8', // pink
    '#a855f7', '#9333ea', '#c084fc', '#d946ef', // purple
    '#f0d060', '#c9a227', '#f5c842', '#e8b820', // gold
  ];

  // Preload sparkle image once for canvas tinting
  const _sparkleImg = new Image();
  _sparkleImg.src = 'assets/sprites/general/sparkle.png';

  function spawnSparkle() {
    const container = document.getElementById('sparkle-container');
    if (!container) return;

    const size  = Math.round(7.9 + Math.random() * 18.5);
    const dur   = 0.8 + Math.random() * 1.4;
    const color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    const left  = Math.random() * 100;
    const top   = Math.random() * 100;

    const el = document.createElement('div');
    el.className = 'sparkle';
    el.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}vw; top:${top}vh;
      --dur:${dur.toFixed(2)}s;
      filter: drop-shadow(0 0 ${Math.round(size * 0.5)}px ${color});
    `;

    const canvas = document.createElement('canvas');
    canvas.width  = size;
    canvas.height = size;
    canvas.style.cssText = 'width:100%;height:100%;display:block;';

    function paint() {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(_sparkleImg, 0, 0, size, size);
      // Replace white pixels with the target colour, preserving alpha shape
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, size, size);
    }

    if (_sparkleImg.complete && _sparkleImg.naturalWidth > 0) {
      paint();
    } else {
      _sparkleImg.addEventListener('load', paint, { once: true });
    }

    el.appendChild(canvas);
    container.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000);
  }

  function startSparkles() {
    stopSparkles();
    // Spawn a burst immediately, then keep a steady rate
    for (let i = 0; i < 6; i++) setTimeout(spawnSparkle, Math.random() * 400);
    _sparkleInterval = setInterval(() => {
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) setTimeout(spawnSparkle, Math.random() * 300);
    }, 250);
  }

  function stopSparkles() {
    if (_sparkleInterval) { clearInterval(_sparkleInterval); _sparkleInterval = null; }
    // Existing sparkles finish their own animations and self-remove via setTimeout
  }

  function setBonusBg(visible) {
    const el = document.getElementById('bg-bonus');
    if (el) el.style.opacity = visible ? '1' : '0';
    if (window.BgMusic) window.BgMusic.playbackRate = visible ? 1.5 : 1.0;
  }

  function start() {
    GameState.phase = 'SIDE_QUEST';
    GameState.sideQuestEarnings = 0;
    GameState.sideQuestDeck = Deck.buildSideQuestDeck();

    setBonusBg(true);
    startSparkles();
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
    stopSparkles();
    UI.showScreen('game');
    UI.updateHUD();
    if (GameState.isQuickDraw && QuickDraw.hasRemaining()) {
      QuickDraw.resume();
    } else {
      Game.drawNextCard();
    }
  }

  // Called by the Complete Quest button
  function onCompleteQuestButton() {
    UI.showSideQuestActions(false);
    completeQuest();
  }

  return { start, onCompleteQuestButton };
})();
