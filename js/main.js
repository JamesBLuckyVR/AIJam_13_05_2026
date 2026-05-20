// Bootstrap — reads config from global data scripts (file:// compatible)
(function init() {
  // Data loaded via <script src="data/config.js"> and <script src="data/cards.js">
  if (typeof QUEST_CONFIG === 'undefined' || typeof QUEST_CARDS === 'undefined') {
    document.body.innerHTML =
      '<div style="color:#ff4444;padding:40px;font-family:serif;text-align:center;">' +
      '<h2>Failed to load Quest! data</h2>' +
      '<p>data/config.js or data/cards.js could not be read.</p></div>';
    return;
  }

  GameState.config   = QUEST_CONFIG;
  GameState.cardDefs = QUEST_CARDS;

  Wallet.init(QUEST_CONFIG.wallet.startingAmount);

  // Set Quick Draw default
  const qdInput = document.getElementById('quickdraw-count');
  if (qdInput) qdInput.value = QUEST_CONFIG.quickDraw.defaultDrawCount;

  // Bet input
  const betInput = document.getElementById('bet-input');
  if (betInput) {
    betInput.min   = QUEST_CONFIG.wallet.minBet || 1;
    betInput.value = Math.min(10, GameState.wallet);
    betInput.addEventListener('input', () => UI.updateIdleWallet());
  }

  // Quick bet buttons
  document.querySelectorAll('.btn-quick-bet').forEach(btn => {
    btn.addEventListener('click', () => {
      const amt  = btn.dataset.amount;
      const inp  = document.getElementById('bet-input');
      inp.value  = amt === 'all'
        ? GameState.wallet
        : Math.min(parseFloat(amt), GameState.wallet);
      UI.updateIdleWallet();
    });
  });

  // Quick Draw adjust buttons
  document.getElementById('qd-decrease').addEventListener('click', () => {
    const inp = document.getElementById('quickdraw-count');
    inp.value = Math.max(QUEST_CONFIG.quickDraw.minDrawCount, (parseInt(inp.value, 10) || 1) - 1);
    UI.updateIdleWallet();
  });
  document.getElementById('qd-increase').addEventListener('click', () => {
    const inp = document.getElementById('quickdraw-count');
    inp.value = Math.min(QUEST_CONFIG.quickDraw.maxDrawCount, (parseInt(inp.value, 10) || 1) + 1);
    UI.updateIdleWallet();
  });
  document.getElementById('quickdraw-count').addEventListener('input', () => UI.updateIdleWallet());

  // Wallet reset button
  document.getElementById('btn-wallet-reset').addEventListener('click', () => {
    Wallet.reset(QUEST_CONFIG.wallet.startingAmount);
    UI.updateIdleWallet();
  });

  // Start buttons
  document.getElementById('btn-quest').addEventListener('click', () => Game.startRound(false));
  document.getElementById('btn-quickdraw').addEventListener('click', () => Game.startRound(true));

  // In-game action buttons
  document.getElementById('btn-flip').addEventListener('click', () => Game.onFlipButton());
  document.getElementById('btn-cashout').addEventListener('click', () => Game.onCashOutButton());

  // Side quest buttons
  document.getElementById('btn-sq-flip').addEventListener('click', () => {
    const canvas = document.getElementById('sq-card-area').querySelector('.card-canvas');
    if (canvas && canvas._flip) canvas._flip(false);
  });
  document.getElementById('btn-complete-quest').addEventListener('click', () =>
    SideQuest.onCompleteQuestButton()
  );

  // Result screen buttons
  document.getElementById('btn-play-again').addEventListener('click', () => Game.resetToIdle());
  document.getElementById('btn-try-again').addEventListener('click', () => Game.resetToIdle());
  document.getElementById('win-rebet').addEventListener('click', () => Game.rebet());
  document.getElementById('loss-rebet').addEventListener('click', () => Game.rebet());

  UI.updateIdleWallet();
  UI.showScreen('idle');

  // Background music — browsers require a user gesture before audio can play,
  // so we try immediately and fall back to the first interaction if blocked.
  const bgMusic = new Audio('assets/audio/tavern_music.mp3');
  bgMusic.loop   = true;
  bgMusic.volume = 0.5;

  bgMusic.play().catch(() => {
    const unlock = () => {
      bgMusic.play();
      document.removeEventListener('click', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);
  });

  // Expose globally so other modules can adjust playback rate
  window.BgMusic = bgMusic;

  // Smooth volume fade — cancels any in-progress fade before starting a new one
  let _fadeTick = null;
  window.fadeBgMusic = function(targetVolume, durationMs) {
    if (_fadeTick) clearInterval(_fadeTick);
    const startVolume = bgMusic.volume;
    const steps       = 30;
    const interval    = durationMs / steps;
    const delta       = (targetVolume - startVolume) / steps;
    let   step        = 0;
    _fadeTick = setInterval(() => {
      step++;
      bgMusic.volume = Math.min(1, Math.max(0, startVolume + delta * step));
      if (step >= steps) clearInterval(_fadeTick);
    }, interval);
  };
})();
