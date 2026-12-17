import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { createShuffledDeck, drawCards } from "./src/api/deck";
import { useVersionCheck } from "./src/hooks/useVersionCheck";
import UpdateBanner from "./src/components/UpdateBanner";

// Порядок номиналов: туз → 2
const RANKS = [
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
const RANK_NAMES = {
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

// Все 52 карты (для способности замены)
const FULL_DECK = [];
for (const rank of RANKS) {
  for (const suit of ["SPADES", "HEARTS", "DIAMONDS", "CLUBS"]) {
    FULL_DECK.push({ value: rank, suit });
  }
}

export default function App() {
  const hasUpdate = useVersionCheck();

  const [deckId, setDeckId] = useState(null);
  const [playerHand, setPlayerHand] = useState([]);
  const [botHand, setBotHand] = useState([]);
  const [currentRankIndex, setCurrentRankIndex] = useState(0);
  const [turn, setTurn] = useState("player"); // 'player' | 'bot'
  const [phase, setPhase] = useState("declare"); // declare | play | challenge | result | gameOver | draw
  const [discarded, setDiscarded] = useState([]);
  const [removedCards, setRemovedCards] = useState([]); // карты, вышедшие из игры
  const [message, setMessage] = useState("");
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastWinner, setLastWinner] = useState(null); // 'player' | 'bot' | 'draw'
  const [peekedCard, setPeekedCard] = useState(null);
  const [blocked, setBlocked] = useState(false); // проверяющий заблокирован
  const [loading, setLoading] = useState(false);

  // Инициализация нового раунда
  const startRound = useCallback(async (firstTurn) => {
    setLoading(true);
    setMessage("Раздача карт...");
    try {
      const id = await createShuffledDeck();
      const pCards = await drawCards(id, 26);
      const bCards = await drawCards(id, 26);
      setDeckId(id);
      setPlayerHand(pCards);
      setBotHand(bCards);
      setCurrentRankIndex(0);
      setTurn(firstTurn || (Math.random() < 0.5 ? "player" : "bot"));
      setPhase("declare");
      setDiscarded([]);
      setRemovedCards([]);
      setPeekedCard(null);
      setBlocked(false);
      setMessage("");
    } catch (e) {
      setMessage("Ошибка загрузки колоды. Попробуйте ещё раз.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    startRound(
      lastWinner === "player"
        ? "player"
        : lastWinner === "bot"
          ? "bot"
          : undefined,
    );
  }, []); // только при монтировании

  // Объявление текущего номинала
  useEffect(() => {
    if (phase === "declare") {
      const rank = RANKS[currentRankIndex];
      setMessage(`Объявлен номинал: ${RANK_NAMES[rank]}`);
      const timer = setTimeout(() => setPhase("play"), 1500);
      return () => clearTimeout(timer);
    }
  }, [phase, currentRankIndex]);

  // Ход бота (сброс карт)
  useEffect(() => {
    if (phase === "play" && turn === "bot") {
      const rank = RANKS[currentRankIndex];
      const matching = botHand.filter((c) => c.value === rank);
      let toDiscard;
      if (matching.length > 0) {
        toDiscard = matching.slice(0, 4); // бот сбрасывает все подходящие (до 4)
      } else {
        // блеф: случайная карта
        toDiscard = [botHand[Math.floor(Math.random() * botHand.length)]];
      }
      setDiscarded(toDiscard);
      setPhase("challenge");
    }
  }, [phase, turn, currentRankIndex, botHand]);

  // Решение бота при проверке
  useEffect(() => {
    if (phase === "challenge" && turn === "player") {
      // проверяющий — бот
      setTimeout(() => {
        const count = discarded.length;
        // Эвристика: если сброшено 3-4 карты — проверяет с вероятностью 0.8, иначе 0.5
        const checkProb = count >= 3 ? 0.8 : 0.5;
        if (Math.random() < checkProb) {
          handleChallenge(true); // проверяет
        } else {
          handleChallenge(false); // верит
        }
      }, 1200);
    }
  }, [phase, turn, discarded]);

  // Обработка проверки
  const handleChallenge = (isCheck) => {
    const rank = RANKS[currentRankIndex];
    const allMatch = discarded.every((c) => c.value === rank);

    if (!isCheck) {
      // Проверяющий поверил — карты уходят из игры
      setRemovedCards((prev) => [...prev, ...discarded]);
      setMessage("Проверяющий поверил. Карты уходят из игры.");
    } else {
      if (allMatch) {
        // Ходящий честен — проверяющий забирает карты
        const newHand = [
          ...(turn === "player" ? botHand : playerHand),
          ...discarded,
        ];
        if (turn === "player") setBotHand(newHand);
        else setPlayerHand(newHand);
        setMessage(
          "Проверка показала: ход честный. Проверяющий забирает карты.",
        );
      } else {
        // Ходящий блефовал — забирает свои карты обратно
        const newHand = [
          ...(turn === "player" ? playerHand : botHand),
          ...discarded,
        ];
        if (turn === "player") setPlayerHand(newHand);
        else setBotHand(newHand);
        setMessage("Проверка показала: ход нечестный. Ходящий забирает карты.");
      }
    }

    setPhase("result");
  };

  // Завершение хода и проверка условий победы/ничьей
  useEffect(() => {
    if (phase !== "result") return;

    const timer = setTimeout(() => {
      const pEmpty = playerHand.length === 0;
      const bEmpty = botHand.length === 0;
      const rank = RANKS[currentRankIndex];

      if (pEmpty || bEmpty) {
        const winner = pEmpty ? "player" : "bot";
        setLastWinner(winner);
        if (winner === "player") {
          setCoins((c) => c + 1);
          const newStreak = streak + 1;
          setStreak(newStreak);
          setBestStreak((prev) => Math.max(prev, newStreak));
        } else {
          setStreak(0);
        }
        setPhase("gameOver");
        setMessage(winner === "player" ? "Вы победили!" : "Бот победил.");
        return;
      }

      if (rank === "2" && playerHand.length > 0 && botHand.length > 0) {
        setLastWinner("draw");
        setStreak(0);
        setPhase("draw");
        setMessage("Ничья! Объявлена двойка, но карты остались у обоих.");
        return;
      }

      // Следующий ход: роли меняются, номинал сдвигается
      setTurn(turn === "player" ? "bot" : "player");
      setCurrentRankIndex((prev) => (prev + 1) % RANKS.length);
      setPhase("declare");
      setDiscarded([]);
      setPeekedCard(null);
      setBlocked(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [phase, playerHand, botHand, currentRankIndex, streak]);

  // Игрок сбрасывает выбранные карты
  const playerDiscard = (cards) => {
    if (cards.length < 1 || cards.length > 4) return;
    setDiscarded(cards);
    setPhase("challenge");
  };

  // Способность: подсмотреть одну карту (1 монета)
  const usePeek = () => {
    if (coins < 1 || discarded.length === 0) return;
    setCoins((c) => c - 1);
    const random = discarded[Math.floor(Math.random() * discarded.length)];
    setPeekedCard(random);
  };

  // Способность: перевернуть все карты (5 монет) — автоматически правильный выбор
  const useRevealAll = () => {
    if (coins < 5 || discarded.length === 0) return;
    setCoins((c) => c - 5);
    const rank = RANKS[currentRankIndex];
    const allMatch = discarded.every((c) => c.value === rank);
    handleChallenge(!allMatch); // если все совпадают → верить (false), иначе проверять (true)
  };

  // Способность: заменить карту (1 монета)
  const useReplace = () => {
    if (coins < 1 || removedCards.length === 0 || playerHand.length === 0)
      return;
    setCoins((c) => c - 1);
    const newCard =
      removedCards[Math.floor(Math.random() * removedCards.length)];
    const idx = Math.floor(Math.random() * playerHand.length);
    const oldCard = playerHand[idx];
    setPlayerHand((prev) => {
      const copy = [...prev];
      copy[idx] = newCard;
      return copy;
    });
    setRemovedCards((prev) => {
      const copy = prev.filter((c) => c !== newCard);
      return [...copy, oldCard];
    });
  };

  // Способность: запретить проверку (5 монет)
  const useBlock = () => {
    if (coins < 5) return;
    setCoins((c) => c - 5);
    setBlocked(true);
    setRemovedCards((prev) => [...prev, ...discarded]);
    setMessage("Проверка заблокирована. Карты уходят из игры.");
    setPhase("result");
  };

  // Рендер карты
  const renderCard = (card, onPress, selected) => (
    <TouchableOpacity
      key={card.code}
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <Image source={{ uri: card.image }} style={styles.cardImage} />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>{message}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {hasUpdate && <UpdateBanner onReload={() => window.location.reload()} />}

      <Text style={styles.header}>Верю — не верю</Text>
      <Text style={styles.stats}>
        Монеты: {coins} | Стрик: {streak} | Рекорд: {bestStreak}
      </Text>
      <Text style={styles.message}>{message}</Text>

      {/* Рука бота (скрыта) */}
      <Text style={styles.label}>Рука бота ({botHand.length})</Text>
      <View style={styles.hand}>
        {botHand.map((c) => (
          <View key={c.code} style={styles.cardBack} />
        ))}
      </View>

      {/* Сброшенные карты (стол) */}
      {discarded.length > 0 && (
        <>
          <Text style={styles.label}>На столе:</Text>
          <View style={styles.hand}>
            {discarded.map((c, i) =>
              (phase === "challenge" &&
                turn === "player" &&
                peekedCard &&
                peekedCard.code === c.code) ||
              (phase === "challenge" &&
                turn === "player" &&
                peekedCard === "all") ? (
                renderCard(c)
              ) : (
                <View key={i} style={styles.cardBack} />
              ),
            )}
          </View>
          {peekedCard && peekedCard !== "all" && (
            <Text style={styles.hint}>
              Подсмотрено: {peekedCard.value} {peekedCard.suit}
            </Text>
          )}
        </>
      )}

      {/* Рука игрока */}
      <Text style={styles.label}>Ваша рука ({playerHand.length})</Text>
      <View style={styles.hand}>
        {playerHand.map((c) =>
          renderCard(c, () => {
            if (phase === "play" && turn === "player") {
              // выбор карт для сброса (до 4)
              // упрощённо: по нажатию добавляем/убираем из выбранных
              // для простоты реализации вынесено в отдельный компонент, но здесь опущено
            }
          }),
        )}
      </View>

      {/* Кнопки действий */}
      {phase === "play" && turn === "player" && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              const rank = RANKS[currentRankIndex];
              const matching = playerHand.filter((c) => c.value === rank);
              if (matching.length > 0) playerDiscard(matching.slice(0, 4));
            }}
          >
            <Text style={styles.buttonText}>
              Честный ход (все {RANK_NAMES[RANKS[currentRankIndex]]})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {phase === "challenge" && turn === "player" && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => handleChallenge(false)}
          >
            <Text style={styles.buttonText}>Верю</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button}
            onPress={() => handleChallenge(true)}
          >
            <Text style={styles.buttonText}>Проверить</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Способности игрока */}
      {turn === "player" && phase === "play" && (
        <View style={styles.abilities}>
          <TouchableOpacity style={styles.ability} onPress={useReplace}>
            <Text>Заменить карту (1 🪙)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ability} onPress={useBlock}>
            <Text>Запретить проверку (5 🪙)</Text>
          </TouchableOpacity>
        </View>
      )}

      {turn === "player" && phase === "challenge" && (
        <View style={styles.abilities}>
          <TouchableOpacity style={styles.ability} onPress={usePeek}>
            <Text>Подсмотреть карту (1 🪙)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ability} onPress={useRevealAll}>
            <Text>Перевернуть все (5 🪙)</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Завершение игры */}
      {phase === "gameOver" && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.button}
            onPress={() =>
              startRound(lastWinner === "player" ? "player" : "bot")
            }
          >
            <Text style={styles.buttonText}>Следующий раунд</Text>
          </TouchableOpacity>
        </View>
      )}
      {phase === "draw" && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => startRound(undefined)}
          >
            <Text style={styles.buttonText}>Новый раунд</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#1a1a2e", flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  stats: { color: "#ccc", textAlign: "center", marginBottom: 8 },
  message: {
    color: "#ffcc00",
    textAlign: "center",
    marginBottom: 12,
    fontSize: 16,
  },
  label: { color: "#aaa", marginTop: 8, marginBottom: 4 },
  hand: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  card: { margin: 4, borderWidth: 2, borderColor: "transparent" },
  cardSelected: { borderColor: "#00ff00" },
  cardImage: { width: 60, height: 90 },
  cardBack: {
    width: 60,
    height: 90,
    backgroundColor: "#2a2a4a",
    borderRadius: 6,
    margin: 4,
    borderWidth: 1,
    borderColor: "#555",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
    gap: 12,
  },
  button: { backgroundColor: "#4a4a8a", padding: 12, borderRadius: 8 },
  buttonText: { color: "#fff", fontWeight: "bold" },
  abilities: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
    gap: 8,
  },
  ability: { backgroundColor: "#333", padding: 8, borderRadius: 6 },
  hint: { color: "#0f0", textAlign: "center", marginTop: 4 },
});
