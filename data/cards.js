// Card definitions — add new card names or sprite paths here
// Loaded as a script tag (works with file:// protocol)
const QUEST_CARDS = {
  positive: [
    { id: 'p_rusty_coin',  name: 'Rusty Coin',       rarity: 'Common',    sprite: 'rusty_coin.png'    },
    { id: 'p_torn_scroll', name: 'Torn Scroll',       rarity: 'Common',    sprite: 'torn_scroll.png'   },
    { id: 'p_cracked_gem', name: 'Cracked Gem',       rarity: 'Common',    sprite: 'cracked_gem.png'   },
    { id: 'p_coin',        name: 'Gold Coin',         rarity: 'Uncommon',  sprite: 'gold_coin.png'     },
    { id: 'p_potion',      name: 'Healing Potion',    rarity: 'Uncommon',  sprite: 'hermit_potion.png' },
    { id: 'p_gem',         name: 'Enchanted Gem',     rarity: 'Rare',      sprite: 'enchanted_gem.png' },
    { id: 'p_chest',       name: 'Gold Chest',        rarity: 'Rare',      sprite: 'gold_chest.png'    },
    { id: 'p_sword',       name: "Hero's Blade",      rarity: 'Epic',      sprite: 'hero_sword.png'    },
    { id: 'p_ring',        name: 'Magic Ring',        rarity: 'Epic',      sprite: 'magic_ring.png'    },
    { id: 'p_dragon',      name: "Dragon's Hoard",    rarity: 'Legendary', sprite: 'dragon_hoard.png'  }
  ],
  negative: [
    { id: 'n_goblin',  name: 'Goblin Ambush',  sprite: 'goblin_ambush.png' },
    { id: 'n_trap',    name: 'Dungeon Trap',    sprite: 'trap.png'          },
    { id: 'n_curse',   name: 'Dark Curse',     sprite: 'cursed.png'        },
    { id: 'n_bandit',  name: 'Bandit Attack',   sprite: 'bandit_ambush.png' },
    { id: 'n_mimic',   name: 'Mimic Chest',     sprite: 'mimic.png'         },
    { id: 'n_wraith',  name: "Wraith's Touch",  sprite: 'wraith.png'        },
    { id: 'n_pitfall', name: 'Pitfall',         sprite: 'pitfall.png'       }
  ],
  sidequest: [
    { id: 'sq_portal', name: 'Mysterious Portal', sprite: 'portal.png' },
    { id: 'sq_path',   name: 'Hidden Path',        sprite: 'map.png'    },
    { id: 'sq_shrine', name: 'Ancient Shrine',     sprite: 'shrine.png' }
  ],
  // Sprite image filenames per category (relative to assets/sprites/<category>/)
  // Add filenames here when you drop new square PNG sprites into the folders.
  // Leave arrays empty to use the built-in placeholder canvas art.
  sprites: {
    positive:  [],
    negative:  [],
    sidequest: []
  }
};
