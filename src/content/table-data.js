export const SUITS = ["Moons", "Stars", "Flames", "Tides"];

export const SUIT_SYMBOLS = {
  Moons: "☾",
  Stars: "✦",
  Flames: "♢",
  Tides: "≈",
};

export const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

export const GAME_TYPES = {
  poker: "poker",
  uno: "uno",
  spades: "spades",
};

export const SPADES_TRUMP_SUIT = "Moons";
export const SPADES_HAND_SIZE = 3;

export const UNO_COLORS = ["Crimson", "Gold", "Leaf", "Azure"];

export const UNO_COLOR_SYMBOLS = {
  Crimson: "R",
  Gold: "Y",
  Leaf: "G",
  Azure: "B",
  Wild: "W",
};

export const UNO_NUMBER_VALUES = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
export const UNO_ACTION_VALUES = ["Skip", "Reverse", "+2"];
export const UNO_WILD_VALUES = ["Wild", "+4"];

export const PHASES = [
  {
    name: "Arcane Ante",
    description: "Three private cards are dealt. Everyone antes, then the first betting pass begins.",
  },
  {
    name: "First Rune",
    description: "The first shared rune card flips face-up and sparks a fresh betting pass.",
  },
  {
    name: "Second Rune",
    description: "A second rune hits the felt. Pairs, straights, and flushes start getting petty.",
  },
  {
    name: "Final Rune",
    description: "The last shared rune appears. One more betting pass before everybody argues at showdown.",
  },
  {
    name: "Showdown",
    description: "Everyone still standing reveals. Best 3-card hand wins, unless Patch Notes says otherwise.",
  },
];

export const TABLE_EVENTS = [
  {
    id: "house-special",
    name: "House Special",
    description: "The tavern throws 2 chips into the pot to make the room more irresponsible.",
    category: "economy",
    apply(game) {
      game.state.pot += 2;
    },
  },
  {
    id: "cheap-seats",
    name: "Cheap Seats",
    description: "The crowd is broke. Raises are only 1 chip this round.",
    category: "economy",
    apply(game) {
      game.state.raiseAmount = 1;
    },
  },
  {
    id: "high-rollers",
    name: "High Rollers",
    description: "The room gets loud. Raises are 3 chips this round.",
    category: "chaos",
    apply(game) {
      game.state.raiseAmount = 3;
    },
  },
  {
    id: "lucky-lantern",
    name: "Lucky Lantern",
    description: "A cursed chandelier blesses everyone with 1 bonus mana.",
    category: "defense",
    apply(game) {
      game.state.players.forEach((player) => {
        player.mana += 1;
      });
    },
  },
  {
    id: "open-tab",
    name: "Open Tab",
    description: "The barkeep slides every wizard 2 extra chips and regrets it immediately.",
    category: "economy",
    apply(game) {
      game.state.players.forEach((player) => {
        player.stack += 2;
      });
    },
  },
];

export const TABLE_BANTER = {
  bluff: {
    round: [
      "If anyone asks, I definitely earned these cards.",
      "The best strategy is confidence and a little fraud.",
    ],
    rune: [
      "A new rune? Excellent. More things to lie about.",
      "Look at that. Fresh material for bad decisions.",
    ],
    showdown: [
      "If I lose, please describe it as performance art.",
      "I would like the record to show I looked incredible doing this.",
    ],
  },
  frost: {
    round: [
      "I have audited this table and remain disappointed.",
      "Let's keep the chaos itemized, please.",
    ],
    rune: [
      "The probabilities have shifted. Naturally, for the worse.",
      "Good. More data. More reasons to distrust everyone.",
    ],
    showdown: [
      "Showdown is just accounting with emotional consequences.",
      "Somebody is about to misunderstand variance in public.",
    ],
  },
  chaos: {
    round: [
      "I licked one of the chips. It knows secrets now.",
      "If I win, the rules were good. If I lose, the rules were targeted.",
    ],
    rune: [
      "That rune looks unstable. I love it already.",
      "The table made a noise. I trust it completely.",
    ],
    showdown: [
      "Showdown time. Nobody breathe normal.",
      "If this works, I meant it. If not, same.",
    ],
  },
};

export const PERSONALITY_MOODS = {
  bluff: "deception",
  frost: "defense",
  chaos: "chaos",
};

export const DAILY_MODIFIERS = [
  {
    id: "bonus-orb",
    name: "Bonus Orb",
    description: "Everyone starts each round with +1 mana.",
  },
  {
    id: "packed-spellbook",
    name: "Packed Spellbook",
    description: "Everyone draws 1 extra spell each round.",
  },
  {
    id: "rich-seats",
    name: "Rich Seats",
    description: "Everyone gets +2 chips at the start of each round.",
  },
  {
    id: "crooked-ante",
    name: "Crooked Ante",
    description: "Antes cost 2 chips instead of 1.",
  },
  {
    id: "cheap-magic",
    name: "Cheap Magic",
    description: "The first spell each round costs 1 less mana for everyone.",
  },
  {
    id: "wild-rune",
    name: "Wild Rune",
    description: "The first revealed community rune each round becomes wild.",
  },
];
