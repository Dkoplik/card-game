export const RANKS = [
  "ACE",
  "KING",
  "QUEEN",
  "JACK",
  "10",
  "9",
  "8",
  "7",
  "6",
  "5",
  "4",
  "3",
  "2",
];

export const RANK_NAMES = {
  ACE: "Туз",
  KING: "Король",
  QUEEN: "Дама",
  JACK: "Валет",
  10: "10",
  9: "9",
  8: "8",
  7: "7",
  6: "6",
  5: "5",
  4: "4",
  3: "3",
  2: "2",
};

export const CARD_BACK_URI = "https://deckofcardsapi.com/static/img/back.png";

export const MAX_DISCARD = 4;

export const DECK_SIZE = 52;

// Какую долю колоды выкидываем перед раздачей (сгорает, в игру не идёт).
// 0.5 = выкидываем половину (26 карт), оставшиеся 26 делятся 13/13.
export const DISCARD_RATIO = 0.5;

// Все тайминги в одном месте — легко подкрутить баланс
export const TIMINGS = {
  DECLARE_PHASE: 1200,
  BANNER_DURATION: 1000,
  BOT_PLAY_DELAY: 1000,
  BOT_CHALLENGE_DECISION: 400,
  BOT_CHALLENGE_BANNER: 1000,
  RESULT_PHASE: 1500,
  REVEAL_ALL_HOLD: 1300,
  CHECK_REVEAL_PAUSE: 1000,
};

export const COIN_COST = {
  PEEK: 1,
  REVEAL_ALL: 5,
  REPLACE: 1,
  BLOCK: 5,
};

export const BOT_CHECK_PROB = {
  HIGH: 0.8,
  LOW: 0.5,
};
