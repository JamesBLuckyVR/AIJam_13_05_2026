const Deck = (() => {
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function randomFromArray(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickPositiveCard() {
    const dist = GameState.config.positiveDistribution;
    const pool = [];
    for (const tier of dist) {
      for (let i = 0; i < tier.count; i++) pool.push(tier);
    }
    const tier = pool[Math.floor(Math.random() * pool.length)];
    const defs = GameState.cardDefs.positive.filter(d => d.rarity === tier.rarity);
    const def = defs.length ? randomFromArray(defs) : randomFromArray(GameState.cardDefs.positive);
    return { type: 'positive', multiplier: tier.multiplier, rarity: tier.rarity, name: def.name, id: def.id, sprite: def.sprite || null };
  }

  function pickNegativeCard() {
    const def = randomFromArray(GameState.cardDefs.negative);
    return { type: 'negative', name: def.name, id: def.id, sprite: def.sprite || null };
  }

  function pickSideQuestCard() {
    const def = randomFromArray(GameState.cardDefs.sidequest);
    return { type: 'sidequest', name: def.name, id: def.id, sprite: def.sprite || null };
  }

  function buildMainDeck() {
    const cfg = GameState.config.mainDeck;
    const dist = GameState.config.positiveDistribution;
    const cards = [];

    // Build positive cards from distribution
    for (const tier of dist) {
      const defs = GameState.cardDefs.positive.filter(d => d.rarity === tier.rarity);
      for (let i = 0; i < tier.count; i++) {
        const def = defs.length ? randomFromArray(defs) : randomFromArray(GameState.cardDefs.positive);
        cards.push({ type: 'positive', multiplier: tier.multiplier, rarity: tier.rarity, name: def.name, id: def.id, sprite: def.sprite || null });
      }
    }

    // Negative cards
    for (let i = 0; i < cfg.negativeCount; i++) {
      cards.push(pickNegativeCard());
    }

    // Side quest cards
    for (let i = 0; i < cfg.sideQuestCount; i++) {
      cards.push(pickSideQuestCard());
    }

    return shuffle(cards);
  }

  function buildSideQuestDeck() {
    const cfg = GameState.config.sideQuestDeck;
    const cards = [];
    for (let i = 0; i < cfg.totalCards; i++) {
      if (Math.random() < cfg.positiveChance) {
        cards.push(pickPositiveCard());
      } else {
        cards.push(pickNegativeCard());
      }
    }
    return shuffle(cards);
  }

  function drawCard(deck) {
    return deck.pop() || null;
  }

  return { buildMainDeck, buildSideQuestDeck, drawCard };
})();
