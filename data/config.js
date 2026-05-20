// Game balance configuration — edit values here to tune gameplay
// Loaded as a script tag (works with file:// protocol)
const QUEST_CONFIG = {
  wallet: {
    startingAmount: 1000,
    minBet: 1,
    maxBet: null
  },
  mainDeck: {
    totalCards: 100,
    positiveCount: 44,
    negativeCount: 48,
    sideQuestCount: 8
  },
  sideQuestDeck: {
    totalCards: 10,
    positiveChance: 0.5
  },
  // Distribution of the 44 positive card slots across multiplier tiers.
  // counts must sum to mainDeck.positiveCount (44).
  // rarity links to the card pool in QUEST_CARDS.positive.
  positiveDistribution: [
    { multiplier: 0.2,  rarity: 'Common',    count: 12 },
    { multiplier: 0.5,  rarity: 'Common',    count: 10 },
    { multiplier: 1.0,  rarity: 'Uncommon',  count: 9  },
    { multiplier: 2.0,  rarity: 'Uncommon',  count: 6  },
    { multiplier: 3.0,  rarity: 'Rare',      count: 4  },
    { multiplier: 5.0,  rarity: 'Epic',      count: 2  },
    { multiplier: 10.0, rarity: 'Legendary', count: 1  }
  ],
  quickDraw: {
    defaultDrawCount: 5,
    minDrawCount: 1,
    maxDrawCount: 30,
    cardRevealDelayMs: 1000
  },
  card: {
    flipThresholdPercent: 0.5,
    flipAnimationMs: 500,
    quickFlipAnimationMs: 200,
    postRevealDelayMs: 1200
  }
};
