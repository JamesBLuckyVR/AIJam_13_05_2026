# Quest! — CLAUDE.md

AI reference document for the "Quest!" project. Keep this file updated as the codebase evolves.

---

## Game Concept

**Quest!** by Lucky Logic is a browser-based casino card game with a fantasy adventure theme. Players bet a wager and draw from a 100-card Main Quest deck. Positive cards accumulate earnings, negative cards end the round in a loss, and Side Quest cards trigger a bonus mini-deck. The goal: draw as many positive cards as possible before cashing out.

---

## Tech Stack

| Concern | Approach |
|---|---|
| Runtime | Pure HTML/CSS/JS — no build step, no frameworks |
| Protocol | Works with `file://` (data loaded via `<script>` tags) and `http://` (GitHub Pages) |
| State | Single global `GameState` object in `js/state.js` |
| Persistence | `localStorage` for wallet balance |
| Graphics | HTML5 Canvas for card rendering and peel mechanic |
| Deployment | GitHub Actions → GitHub Pages (push to `main` branch) |

---

## File Architecture

```
index.html                    Entry point (loads all CSS + JS in order)
data/
  config.js                   Balance values (QUEST_CONFIG global)
  cards.js                    Card names and sprite lists (QUEST_CARDS global)
css/
  main.css                    CSS variables, layout, typography, buttons
  card.css                    Card canvas sizing, deck visual
  ui.css                      Screen layouts, HUD, result screens, notices
js/
  state.js                    GameState singleton (single source of truth)
  wallet.js                   localStorage wallet (Wallet module)
  deck.js                     Deck building and Fisher-Yates shuffle (Deck module)
  card.js                     Canvas card rendering + 2D fold/peel mechanic (Card module)
  ui.js                       Screen switching, HUD updates, notices (UI module)
  sidequest.js                Side Quest phase logic (SideQuest module)
  quickdraw.js                Auto-draw mechanic (QuickDraw module)
  game.js                     Game flow state machine (Game module)
  main.js                     Bootstrap: wires config, event listeners, shows idle
assets/
  sprites/positive/           Square PNG sprites for positive cards (add any PNG here)
  sprites/negative/           Square PNG sprites for negative cards
  sprites/sidequest/          Square PNG sprites for side quest cards
.github/workflows/pages.yml   Auto-deploys main branch to GitHub Pages
```

---

## Game State Machine

```
IDLE → QUEST_ACTIVE → CARD_DRAWN → CARD_REVEALED ──► positive → QUEST_ACTIVE
                                                  ──► negative → LOSS
                                                  ──► sidequest → SIDE_QUEST
                                                                     │
                    CASH_OUT ◄── Cash Out button                     │
                                                              positive → SIDE_QUEST (loop)
                                                              negative → QUEST_ACTIVE (soft loss)
                                                              Complete Quest → QUEST_ACTIVE
```

`GameState.phase` holds the current state string.

---

## Earnings Model

1. **Round start**: `wallet -= bet` (deducted immediately)
2. **Positive card**: `roundEarnings += bet × card.multiplier`
3. **Side Quest positive**: `sideQuestEarnings += bet × card.multiplier`
4. **Side Quest negative**: `sideQuestEarnings = 0`, return to main deck (soft loss)
5. **Complete Quest**: `roundEarnings += sideQuestEarnings`
6. **Cash Out**: `wallet += roundEarnings` (net = `roundEarnings - bet`)
7. **Loss**: Round ends; no wallet change (bet already deducted)

---

## Deck Composition

| Type | Count | Notes |
|---|---|---|
| Positive | 40 | Weighted pyramid distribution (see `QUEST_CONFIG.positiveDistribution`) |
| Negative | 55 | Instant loss |
| Side Quest | 5 | Triggers bonus mini-deck |
| **Total** | **100** | |

**Positive distribution (default)**:
- 20 × 1.5x, 10 × 2.0x, 6 × 2.5x, 3 × 3.0x, 1 × 5.0x

**Side Quest deck**: 10 cards, each independently 50% positive / 50% negative (configurable via `positiveChance`). Can be all-positive or all-negative.

---

## Card Peel Mechanic

Cards are rendered on a `<canvas>` (280×400px native, scaled for display). The 2D fold illusion works by:

1. **Back layer**: Full card back drawn on canvas always
2. **Front layer**: Card face drawn with a canvas `clip()` region — only the "peeled" portion is visible
3. **Fold line**: Thin highlight/shadow stroke at the seam

Drag interaction:
- `mousedown`/`touchstart` near an edge → detect direction (top/bottom/left/right, within 70px threshold)
- `mousemove`/`touchmove` → update `foldProgress` (0.0–1.0), redraw
- Release at ≥50% → snap to full reveal, trigger `onReveal` callback
- Release at <50% → snap back to face-down
- **Flip button** or Quick Draw → animate `foldProgress` 0→1 programmatically

---

## Asset System

Cards are drawn entirely in canvas code (no external images required). Sprites are placeholder canvas art until real images are provided.

**To add real sprite images**:
1. Drop square PNG files into `assets/sprites/positive/`, `assets/sprites/negative/`, or `assets/sprites/sidequest/`
2. Add the filename string to the corresponding `sprites` array in `data/cards.js`
3. Update `card.js` → `drawSprite()` to load via `new Image()` when sprites array is non-empty

**Card face layout** (top to bottom):
- Label (multiplier / "END" / "SIDE QUEST!") — revealed first during peel
- Sprite (square, 240×240 area)
- Card name (italic)

---

## Balance Tuning Guide

All balance levers are in `data/config.js` (`QUEST_CONFIG`):

| Key | Effect |
|---|---|
| `wallet.startingAmount` | Player's starting balance |
| `mainDeck.positiveCount` | Positive cards in the 100-card deck |
| `mainDeck.negativeCount` | Negative cards — drives house edge |
| `mainDeck.sideQuestCount` | Side Quest triggers per deck |
| `positiveDistribution` | How multiplier values are spread across positive slots |
| `sideQuestDeck.positiveChance` | Per-card chance of positive in Side Quest deck |
| `quickDraw.cardRevealDelayMs` | Pause between auto-drawn cards (ms) |
| `card.flipThresholdPercent` | Drag fraction needed to commit to reveal (0.0–1.0) |
| `card.postRevealDelayMs` | Pause after positive reveal before next card draws |

Card names and sprite lists are in `data/cards.js` (`QUEST_CARDS`).

---

## Module API Reference

### `Game`
- `startRound(isQuickDraw)` — validates bet, deducts, builds deck, transitions to game screen
- `drawNextCard()` — pops card from main deck, creates canvas, shows action buttons
- `cashOut()` — adds earnings to wallet, shows win screen
- `endLoss()` — shows loss screen (bet already deducted)
- `resetToIdle()` — clears state, returns to idle screen
- `onFlipButton()` / `onCashOutButton()` — button handlers

### `Card`
- `Card.create(cardData, onReveal)` → `<canvas>` element with peel handlers and `._flip(quick)` method

### `Deck`
- `Deck.buildMainDeck()` → shuffled 100-card array
- `Deck.buildSideQuestDeck()` → shuffled 10-card random array
- `Deck.drawCard(deck)` → pops and returns top card

### `Wallet`
- `Wallet.init(startingAmount)` → reads localStorage, falls back to starting amount
- `Wallet.deductBet(amount)` / `Wallet.addWinnings(amount)`

### `SideQuest`
- `SideQuest.start()` — entry point called when side quest card drawn
- `SideQuest.onCompleteQuestButton()` — called by Complete Quest button

### `QuickDraw`
- `QuickDraw.start(count)` — begins auto-draw loop
- `QuickDraw.stop()` — cancels loop (called on loss or reset)

### `UI`
- `UI.showScreen(name)` — switches active screen
- `UI.updateHUD()` / `UI.updateSideQuestHUD()`
- `UI.setCardArea(canvas, areaId)` — inserts canvas with slide-in animation
- `UI.showNotice(msg, type)` — shows temporary notice banner (`positive`/`negative`/`warning`/`info`)

---

## GitHub Pages Deployment

Workflow: `.github/workflows/pages.yml`
- Trigger: push to `main` branch
- Deploys the root of the repo as a static site
- No build step needed
- Enable GitHub Pages in repo Settings → Pages → Source: GitHub Actions

---

## Known Constraints

- `fetch()` is not used anywhere — data is loaded via `<script>` tags so the game works with `file://` (double-click `index.html`)
- Sprite directory listing is not possible on static hosts — sprite filenames must be listed explicitly in `data/cards.js`
- `localStorage` key: `quest_wallet` — clearing this resets the wallet to `startingAmount`
