const UI = (() => {
  // ── Screen management ─────────────────────────────────────────────────────

  const SCREENS = ['idle', 'game', 'sidequest', 'win', 'loss'];

  function showScreen(name) {
    SCREENS.forEach(s => {
      const el = document.getElementById(`screen-${s}`);
      if (el) el.classList.toggle('active', s === name);
    });
  }

  // ── Format helpers ────────────────────────────────────────────────────────

  function fmt(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // ── Idle screen ───────────────────────────────────────────────────────────

  function updateIdleWallet() {
    document.getElementById('idle-wallet').textContent = fmt(GameState.wallet);
    const betInput = document.getElementById('bet-input');
    const bet = parseFloat(betInput.value) || 0;
    const canPlay = GameState.wallet >= (GameState.config.wallet.minBet || 1);
    const qdCount = parseInt(document.getElementById('quickdraw-count').value, 10);
    const cfg = GameState.config.quickDraw;
    const validQd = !isNaN(qdCount) && qdCount >= cfg.minDrawCount && qdCount <= cfg.maxDrawCount;
    const validBet = canPlay && bet >= 1 && bet <= GameState.wallet;
    document.getElementById('btn-quest').disabled     = !validBet;
    document.getElementById('btn-quickdraw').disabled = !validBet || !validQd;

    if (!canPlay) {
      document.getElementById('no-funds-msg').style.display = 'block';
    } else {
      document.getElementById('no-funds-msg').style.display = 'none';
    }
  }

  // ── HUD ───────────────────────────────────────────────────────────────────

  function updateHUD() {
    document.getElementById('hud-wallet').textContent   = fmt(GameState.wallet);
    document.getElementById('hud-bet').textContent      = fmt(GameState.currentBet);
    document.getElementById('hud-earnings').textContent = fmt(GameState.roundEarnings);
    const remaining = GameState.mainDeck.length;
    document.getElementById('hud-deck-count').textContent = remaining;
    document.getElementById('deck-count').textContent     = remaining;
    updateDeckVisual('deck-visual', remaining, GameState.config.mainDeck.totalCards);
  }

  function updateDeckVisual(id, remaining, total) {
    const el = document.getElementById(id);
    if (!el) return;
    const layers = el.querySelectorAll('.deck-card');
    layers.forEach((l, i) => {
      l.style.opacity = remaining > (layers.length - 1 - i) * Math.ceil(total / layers.length) ? '1' : '0.15';
    });
  }

  // ── Card area ─────────────────────────────────────────────────────────────

  function setCardArea(canvasEl, areaId, skipAnimation) {
    const area = document.getElementById(areaId || 'card-area');
    area.innerHTML = '';
    if (canvasEl) {
      area.appendChild(canvasEl);
      if (!skipAnimation) {
        canvasEl.style.transform = 'translateX(120px)';
        canvasEl.style.opacity = '0';
        requestAnimationFrame(() => {
          canvasEl.style.transition = 'transform 0.35s ease-out, opacity 0.25s ease-out';
          canvasEl.style.transform = 'translateX(0)';
          canvasEl.style.opacity = '1';
        });
      }
    }
  }

  // ── Deal animation ────────────────────────────────────────────────────────

  function animateCardDeal(deckId, areaId, cb) {
    new Audio('assets/audio/card_draw_1.mp3').play().catch(() => {});
    const deckCardsEl = document.querySelector(`#${deckId} .deck-cards`);
    const areaEl = document.getElementById(areaId);
    const flyingCard = document.getElementById('flying-card');

    if (!deckCardsEl || !areaEl || !flyingCard) { if (cb) cb(); return; }

    const deckRect = deckCardsEl.getBoundingClientRect();
    const areaRect = areaEl.getBoundingClientRect();
    const cardW = deckRect.width;
    const cardH = deckRect.height;

    const endX = areaRect.left + (areaRect.width - cardW) / 2;
    const endY = areaRect.top + (areaRect.height - cardH) / 2;

    flyingCard.style.transition = 'none';
    flyingCard.style.width  = cardW + 'px';
    flyingCard.style.height = cardH + 'px';
    flyingCard.style.left   = deckRect.left + 'px';
    flyingCard.style.top    = deckRect.top  + 'px';
    flyingCard.style.display = 'block';

    flyingCard.offsetHeight; // force reflow before transition

    flyingCard.style.transition = 'left 0.45s cubic-bezier(0.25,0.46,0.45,0.94), top 0.45s cubic-bezier(0.25,0.46,0.45,0.94)';
    flyingCard.style.left = endX + 'px';
    flyingCard.style.top  = endY + 'px';

    function onEnd(e) {
      if (e.propertyName !== 'left') return;
      flyingCard.removeEventListener('transitionend', onEnd);
      flyingCard.style.display = 'none';
      if (cb) cb();
    }
    flyingCard.addEventListener('transitionend', onEnd);
  }

  function clearCardArea(areaId) {
    const area = document.getElementById(areaId || 'card-area');
    area.innerHTML = '';
  }

  // ── Action buttons ────────────────────────────────────────────────────────

  function showActions(show) {
    const el = document.getElementById('card-actions');
    if (el) el.classList.toggle('hidden', !show);
    // Re-enable Cash Out whenever actions are freshly shown for a new card
    if (show) {
      const btn = document.getElementById('btn-cashout');
      if (btn) btn.disabled = false;
    }
  }

  function disableCashOut() {
    const btn = document.getElementById('btn-cashout');
    if (btn) btn.disabled = true;
  }

  function showSideQuestActions(show) {
    const el = document.getElementById('sq-card-actions');
    if (el) el.classList.toggle('hidden', !show);
    if (show) {
      const btn = document.getElementById('btn-complete-quest');
      if (btn) btn.disabled = false;
    }
  }

  function disableCompleteQuest() {
    const btn = document.getElementById('btn-complete-quest');
    if (btn) btn.disabled = true;
  }

  // ── Side quest HUD ────────────────────────────────────────────────────────

  function updateSideQuestHUD() {
    document.getElementById('sq-earnings').textContent = fmt(GameState.sideQuestEarnings);
    const remaining = GameState.sideQuestDeck.length;
    document.getElementById('sq-deck-count').textContent = remaining;
    updateDeckVisual('sq-deck-visual', remaining, GameState.config.sideQuestDeck.totalCards);
  }

  // ── Result screens ────────────────────────────────────────────────────────

  function setRebetInfo(infoId) {
    const bet = GameState.currentBet;
    let text = fmt(bet);
    if (GameState.isQuickDraw) text += `\nQuick: ${GameState.quickDrawCount}`;
    document.getElementById(infoId).textContent = text;
  }

  function showWinScreen(earnings, bet, sqEarnings) {
    const net = earnings + sqEarnings;
    document.getElementById('win-bet').textContent      = fmt(bet);
    document.getElementById('win-earnings').textContent = fmt(earnings);
    const sqRow = document.getElementById('win-sq-row');
    sqRow.style.display = sqEarnings > 0 ? '' : 'none';
    document.getElementById('win-sq-earnings').textContent = '+' + fmt(sqEarnings);
    document.getElementById('win-net').textContent      = (net >= 0 ? '+' : '') + fmt(net);
    document.getElementById('win-net').className        = net >= 0 ? 'stat-value positive' : 'stat-value negative';
    document.getElementById('win-wallet').textContent   = fmt(GameState.wallet);
    setRebetInfo('win-rebet-info');
    showScreen('win');
    if (window.fadeBgMusic) fadeBgMusic(0, 1200);
    new Audio('assets/audio/victoryquack.mp3').play().catch(() => {});
  }

  function showLossScreen(bet) {
    document.getElementById('loss-bet').textContent     = fmt(bet);
    document.getElementById('loss-wallet').textContent  = fmt(GameState.wallet);
    setRebetInfo('loss-rebet-info');
    showScreen('loss');
    if (window.fadeBgMusic) fadeBgMusic(0, 1200);
    new Audio('assets/audio/defeatquack.mp3').play().catch(() => {});
  }

  // ── Notification banner ───────────────────────────────────────────────────

  function showNotice(msg, type) {
    const banner = document.getElementById('notice-banner');
    if (!banner) return;
    banner.textContent = msg;
    banner.className = `notice-banner notice-${type || 'info'} visible`;
    clearTimeout(banner._timeout);
    banner._timeout = setTimeout(() => banner.classList.remove('visible'), 2800);
  }

  // ── Side quest entry banner ───────────────────────────────────────────────

  function showSideQuestBanner(cb) {
    const overlay = document.getElementById('sidequest-entry-overlay');
    if (!overlay) { if (cb) cb(); return; }
    overlay.classList.add('visible');
    setTimeout(() => {
      overlay.classList.remove('visible');
      if (cb) cb();
    }, 2500);
  }

  return {
    showScreen,
    fmt,
    updateIdleWallet,
    updateHUD,
    updateSideQuestHUD,
    setCardArea,
    animateCardDeal,
    clearCardArea,
    showActions,
    disableCashOut,
    showSideQuestActions,
    disableCompleteQuest,
    showWinScreen,
    showLossScreen,
    showNotice,
    showSideQuestBanner,
  };
})();
