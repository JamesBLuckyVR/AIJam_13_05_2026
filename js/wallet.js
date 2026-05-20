const Wallet = (() => {
  const STORAGE_KEY = 'quest_wallet';

  function init(startingAmount) {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = parseFloat(stored);
    const amount = stored !== null && !isNaN(parsed) ? parsed : startingAmount;
    GameState.wallet = amount;
    return amount;
  }

  function set(amount) {
    GameState.wallet = Math.max(0, amount);
    localStorage.setItem(STORAGE_KEY, GameState.wallet.toString());
  }

  function deductBet(amount) {
    set(GameState.wallet - amount);
  }

  function addWinnings(amount) {
    set(GameState.wallet + amount);
  }

  function reset(startingAmount) {
    set(startingAmount);
  }

  return { init, set, deductBet, addWinnings, reset };
})();
