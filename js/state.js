// Central game state — single source of truth, never mutated directly by UI
const GameState = {
  // Loaded from JSON
  config: null,
  cardDefs: null,

  // Phase: IDLE | QUEST_ACTIVE | CARD_DRAWN | CARD_REVEALED | SIDE_QUEST | CASH_OUT | LOSS
  phase: 'IDLE',

  // Financial
  wallet: 0,
  currentBet: 0,
  roundEarnings: 0,       // main quest earnings only
  sideQuestEarnings: 0,   // current active side quest session
  totalSideQuestEarnings: 0, // cumulative completed side quest bonuses this round

  // Decks (arrays; pop() = draw from top)
  mainDeck: [],
  sideQuestDeck: [],

  // Current drawn card object
  currentCard: null,
  isSideQuestCard: false,

  // Round stats
  drawnCount: 0,
  positiveDrawnCount: 0,

  // Quick Draw
  quickDrawCount: 5,
  isQuickDraw: false,
};
