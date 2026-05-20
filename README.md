# Quest! — by Lucky Logic

> A casino-style card game with a fantasy adventure twist. Place your wager, draw from the deck, and press your luck — or walk away with your gold.

---

## How to Play

### Starting a Round

1. **Set your wager** — type an amount or use the quick-bet buttons ($10, $25, $50, $100, All In)
2. **Choose your start method**:
   - **Quest!** — start a manual round where you control every flip
   - **⚡ Quick Draw** — set a number of cards to auto-draw before pressing this

Your wager is deducted from your wallet when the round begins.

---

### The Main Quest Deck

The deck contains **100 cards**:

| Card Type | Count | Effect |
|---|---|---|
| ✦ Positive | 40 | Multiplies your wager and adds to your earnings |
| 💀 Negative | 55 | Round ends immediately — you lose your wager |
| 🌀 Side Quest | 5 | Triggers a bonus mini-deck |

Each turn, a card is automatically drawn **face-down** into the play space.

---

### Flipping a Card

When a face-down card appears, you have two choices:

- **Cash Out** — take all your current earnings, add them to your wallet, and end the round safely
- **Flip the card** — reveal what's underneath

**To flip**, you can:
- Click the **Flip Card** button for an instant reveal
- **Click and drag from any edge** of the card to slowly peel it back — drag past 50% to commit the flip, or release early to close it back up

---

### Card Results

| What you see | What it means |
|---|---|
| **Green number** (e.g. `2.5x`) | Positive card — your wager x that multiplier is added to your earnings |
| **Red "END"** | Negative card — round over, wager lost |
| **Yellow "SIDE QUEST!"** | Bonus round triggered |

**Earnings accumulate** — each positive card adds to a running total. Cash out any time to claim what you have built up.

---

### Side Quest (Bonus Round)

Drawing a Side Quest card opens a separate 10-card mini-deck. Each card in this deck is **randomly** positive or negative — the deck could be all positive, all negative, or anything in between.

- **Positive card** — earnings are added to your Side Quest bonus pool
- **Negative card** — your Side Quest earnings are wiped, but you **return safely** to the Main Quest with your existing round earnings intact
- **Complete Quest** — cash out the Side Quest at any time, adding your bonus to the round earnings

---

### Quick Draw Mode

Set the **Quick Draw** card count before starting. Clicking **Quick Draw** will:

1. Start the round and deduct your wager
2. Automatically draw and reveal cards one by one (1 second between reveals)
3. **Stop early** if a negative card is drawn (round ends in a loss)
4. **Auto cash out** when the specified number of cards is reached

Quick Draw skips Side Quest mini-decks — they are treated as a continue.

---

### Winning and Losing

**Win (Cash Out):**
Your round earnings are added to your wallet. Net gain = earnings minus original wager.

**Loss:**
The round ends and your wager stays deducted. Any earnings from that round are lost.

---

## Running Locally

Just open `index.html` in any modern browser — no server needed.

Your wallet is automatically saved to your browser's local storage between sessions.
To reset your wallet, clear your browser's local storage for this page.

---

## Hosted Version

The game is hosted via GitHub Pages. Push to the `main` branch to deploy automatically.

---

## Tuning the Game

All balance values are in `data/config.js`:

- **Starting wallet** — `wallet.startingAmount`
- **Deck composition** — `mainDeck.positiveCount`, `negativeCount`, `sideQuestCount`
- **Multiplier distribution** — `positiveDistribution` (how 40 positive cards spread across tiers)
- **Side Quest odds** — `sideQuestDeck.positiveChance` (0.0 to 1.0)
- **Quick Draw speed** — `quickDraw.cardRevealDelayMs`

Card names are in `data/cards.js`.

---

## Adding Card Artwork

1. Drop square PNG sprites into one of:
   - `assets/sprites/positive/`
   - `assets/sprites/negative/`
   - `assets/sprites/sidequest/`
2. Add the filename to the matching `sprites` array in `data/cards.js`

Each drawn card picks a random sprite from its category. Built-in placeholder art is used until sprites are provided.

---

*Quest! is a prototype. Wallet progress is stored locally in your browser only.*
