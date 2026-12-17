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

// Все тайминги в одном месте — легко подкрутить баланс
export const TIMINGS = {
  DECLARE_PHASE: 1200, // показ объявленного номинала перед ходом
  BANNER_DURATION: 1000, // основной баннер ("Твой ход" / "Ход бота")
  BOT_PLAY_DELAY: 1000, // пауза перед сбросом карт ботом
  BOT_CHALLENGE_DECISION: 400, // пауза перед баннером "Бот проверяет/верит"
  BOT_CHALLENGE_BANNER: 1000, // длительность баннера решения бота
  RESULT_PHASE: 1500, // пауза после результата хода
  REVEAL_ALL_HOLD: 1300, // показ всех карт после способности "Перевернуть все"
};

export const COIN_COST = {
  PEEK: 1,
  REVEAL_ALL: 5,
  REPLACE: 1,
  BLOCK: 5,
};

export const BOT_CHECK_PROB = {
  HIGH: 0.8, // бот проверяет, когда сброшено 3–4 карты
  LOW: 0.5, // бот проверяет, когда сброшено 1–2 карты
};
