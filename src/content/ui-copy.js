export const TITLE_TABLE_GAMES = {
  poker: {
    id: "poker",
    name: "Arcane Table",
    kicker: "The original backroom table. Three rivals. One suspicious pot.",
    copy: "Bluff, bet, spend mana, and survive the loudest table in the tavern.",
    note: "Check, raise, fold, or pull a spell from the pouch when the room deserves it.",
    playable: true,
  },
  uno: {
    id: "uno",
    name: "Wizard Uno",
    kicker: "Fast curses. Loud reversals. Absolutely no dignity.",
    copy: "Race through your hand, weaponize color changes, and turn every draw into a personal slight.",
    note: "Match color or value, then use wilds and action cards to keep the whole room off-balance.",
    playable: true,
  },
  spades: {
    id: "spades",
    name: "Wizard Spades",
    kicker: "Short bids. Sharp tricks. Trump moons.",
    copy: "Call your bid, follow suit, and use trump at the exact moment someone gets too comfortable.",
    note: "This is a compact tavern Spades table: 3 cards, 3 tricks, and exact bids matter more than style.",
    playable: true,
  },
};

export const TUTORIAL_CONTENT = {
  poker: [
    "1. Each round deals 3 private cards to every wizard, then 3 shared runes appear one by one.",
    "2. On your turn, you can check or call, raise, fold, or cast 1 spell before you act.",
    "3. You begin each round with 6 mana, so it helps to save a little for the later turns.",
    "4. Your best 3-card hand wins, unless a spell or table effect changes the rules for that round.",
    "5. If a spell needs a target, the game will highlight what to click next.",
  ],
  uno: [
    "1. Match the top discard by color or value. Wild cards let you choose the next color.",
    "2. You may draw once on your turn. After that, either play the new card if it fits or pass.",
    "3. Skip, Reverse, +2, Wild, and +4 all work like dirty wizard table etiquette should.",
    "4. Empty your hand before the other wizards do. This mode is about speed, not a pot.",
    "5. If you play a Wild or +4, pick the color you want the whole table to obey next.",
  ],
  spades: [
    "1. Wizard Spades is a short 3-card table. Everyone bids 0 to 3 tricks before the hand starts.",
    "2. You must follow the lead suit if you can. If you cannot, you may throw anything.",
    "3. Moons are trump at this table. They beat the lead suit once trump has hit the trick.",
    "4. Exact bids score best. Missing your contract hurts much more than overmaking it.",
    "5. Click a card in your hand, then play it when it is your turn.",
  ],
};

export const ONBOARDING_STEPS = {
  poker: [
    {
      focus: "hand",
      title: "Start with your cards",
      copy: "This is your hand. Read these first before you worry about anything else on the table.",
    },
    {
      focus: "actions",
      title: "Then pick a move",
      copy: "These three buttons handle the core turn: stay in, raise the table, or fold out.",
    },
    {
      focus: "spells",
      title: "Your spells live in the pouch",
      copy: "The pouch by your wizard's right hand opens your spell list. Cast once per turn when the room deserves it.",
    },
  ],
  uno: [
    {
      focus: "table",
      title: "Watch the discard",
      copy: "Match the live card by color or value. This middle stack is the one you obey.",
    },
    {
      focus: "hand",
      title: "Pick one card",
      copy: "Tap a card in your hand to focus it. If it matches, tap again to play it.",
    },
    {
      focus: "actions",
      title: "Draw once, then decide",
      copy: "In Wizard Uno you can draw once each turn, then either play the new match or pass.",
    },
  ],
  spades: [
    {
      focus: "actions",
      title: "Set your bid first",
      copy: "Before any trick starts, set how many tricks you think you will take in this short hand.",
    },
    {
      focus: "hand",
      title: "Then choose your card",
      copy: "Click a card in your hand to focus it. During play, you still have to follow suit if you can.",
    },
    {
      focus: "table",
      title: "Watch the trick",
      copy: "The middle row shows the current trick. Moons are trump and can steal it once they appear.",
    },
  ],
};

export const FACE_VARIANTS = [
  { id: "calm", name: "Calm" },
  { id: "stern", name: "Stern" },
  { id: "wide", name: "Wide-Eyed" },
  { id: "sleepy", name: "Sleepy" },
];

export const POSE_VARIANTS = [
  { id: "neutral", name: "Neutral" },
  { id: "heroic", name: "Heroic" },
  { id: "crooked", name: "Crooked" },
];
