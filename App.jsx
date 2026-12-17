import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, Platform, TouchableOpacity,
} from 'react-native';
import { createShuffledDeck, drawCards } from './src/api/deck';
import { useVersionCheck } from './src/hooks/useVersionCheck';
import UpdateBanner from './src/components/UpdateBanner';
import TopBar from './src/components/TopBar';
import ActionsBar from './src/components/ActionsBar';
import Hand from './src/components/Hand';
import Table from './src/components/Table';
import Banner from './src/components/Banner';
import {
  RANKS, RANK_NAMES, MAX_DISCARD, TIMINGS, COIN_COST, BOT_CHECK_PROB,
  DECK_SIZE, DISCARD_RATIO,
} from './src/constants';

export default function App() {
  const hasUpdate = useVersionCheck();

  const [playerHand, setPlayerHand] = useState([]);
  const [botHand, setBotHand] = useState([]);
  const [currentRankIndex, setCurrentRankIndex] = useState(0);
  const [turn, setTurn] = useState('player');
  const [phase, setPhase] = useState('init');     // ← было 'declare', теперь 'init'
  const [discarded, setDiscarded] = useState([]);
  const [removedCards, setRemovedCards] = useState([]);
  const [message, setMessage] = useState('');
  const [coins, setCoins] = useState(10);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastWinner, setLastWinner] = useState(null);
  const [peekedCard, setPeekedCard] = useState(null);
  const [loading, setLoading] = useState(true);   // ← было false: показываем загрузку сразу
  const [selectedCards, setSelectedCards] = useState([]);
  const [banner, setBanner] = useState(null);
  const bannerTimer = useRef(null);

  // ---------- Баннер ----------
  const showBanner = useCallback((text, duration = TIMINGS.BANNER_DURATION) => {
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    setBanner(text);
    bannerTimer.current = setTimeout(() => setBanner(null), duration);
  }, []);

  // ---------- Проверка ----------
  const handleChallenge = useCallback((isCheck, cards, declarerIsPlayer, rank) => {
    const allMatch = cards.every(c => c.value === rank);
    if (!isCheck) {
      setRemovedCards(prev => [...prev, ...cards]);
      setMessage('Проверяющий поверил. Карты уходят из игры.');
    } else if (allMatch) {
      if (declarerIsPlayer) setBotHand(prev => [...prev, ...cards]);
      else setPlayerHand(prev => [...prev, ...cards]);
      setMessage('Проверка: ход честный. Проверяющий забирает карты.');
    } else {
      if (declarerIsPlayer) setPlayerHand(prev => [...prev, ...cards]);
      else setBotHand(prev => [...prev, ...cards]);
      setMessage('Проверка: ход нечестный. Ходящий забирает карты.');
    }
    setDiscarded([]);
    setPeekedCard(null);
    setPhase('result');
  }, []);

  // ---------- Старт раунда ----------
  const startRound = useCallback(async (firstTurn) => {
    setLoading(true);
    setMessage('Раздача карт...');
    setBanner(null);
    try {
      const id = await createShuffledDeck();

      // Считаем, сколько сжечь и сколько раздать
      const discardCount = Math.floor(DECK_SIZE * DISCARD_RATIO);
      const remaining = DECK_SIZE - discardCount;
      const bCount = Math.floor(remaining / 2);
      const pCount = remaining - bCount; // игроку может достаться на 1 больше при нечётном остатке

      // Сжигаем выброшенную часть — в игру она не идёт
      if (discardCount > 0) {
        await drawCards(id, discardCount);
      }

      const pCards = await drawCards(id, pCount);
      const bCards = await drawCards(id, bCount);

      setPlayerHand(pCards);
      setBotHand(bCards);
      setCurrentRankIndex(0);
      setTurn(firstTurn || (Math.random() < 0.5 ? 'player' : 'bot'));
      setPhase('declare');        // ← phase = 'declare' ТОЛЬКО здесь, после раздачи
      setDiscarded([]);
      setRemovedCards([]);
      setPeekedCard(null);
      setSelectedCards([]);
      setMessage('');
    } catch (e) {
      setMessage('Ошибка загрузки колоды. Попробуйте ещё раз.');
      // phase остаётся 'init' → покажется экран с кнопкой повтора
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    startRound(lastWinner === 'player' ? 'player' : lastWinner === 'bot' ? 'bot' : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Объявление → play ----------
  useEffect(() => {
    if (phase !== 'declare') return;
    // Защита: не запускаем объявление, пока карты не розданы
    if (playerHand.length === 0 && botHand.length === 0) return;
    const rank = RANKS[currentRankIndex];
    setMessage(`Объявлен номинал: ${RANK_NAMES[rank]}`);
    const t = setTimeout(() => setPhase('play'), TIMINGS.DECLARE_PHASE);
    return () => clearTimeout(t);
  }, [phase, currentRankIndex, playerHand.length, botHand.length]);

  // ---------- Баннер при входе в play ----------
  useEffect(() => {
    if (phase !== 'play') return;
    showBanner(turn === 'player' ? 'Твой ход' : 'Ход бота', TIMINGS.BANNER_DURATION);
  }, [phase, turn, showBanner]);

  // ---------- Ход бота ----------
  useEffect(() => {
    if (phase !== 'play' || turn !== 'bot') return;
    const t = setTimeout(() => {
      const rank = RANKS[currentRankIndex];
      const matching = botHand.filter(c => c.value === rank);
      const toDiscard = matching.length > 0
        ? matching.slice(0, MAX_DISCARD)
        : [botHand[Math.floor(Math.random() * botHand.length)]];
      setDiscarded(toDiscard);
      setBotHand(prev => prev.filter(c => !toDiscard.some(d => d.code === c.code)));
      setPhase('challenge');
    }, TIMINGS.BOT_PLAY_DELAY);
    return () => clearTimeout(t);
  }, [phase, turn, currentRankIndex, botHand]);

  // ---------- Решение бота при проверке ----------
  useEffect(() => {
    if (phase !== 'challenge' || turn !== 'player') return;
    const t = setTimeout(() => {
      const prob = discarded.length >= 3 ? BOT_CHECK_PROB.HIGH : BOT_CHECK_PROB.LOW;
      const isCheck = Math.random() < prob;
      showBanner(isCheck ? 'Бот проверяет' : 'Бот верит', TIMINGS.BOT_CHALLENGE_BANNER);
      setTimeout(() => {
        handleChallenge(isCheck, discarded, true, RANKS[currentRankIndex]);
      }, TIMINGS.BOT_CHALLENGE_BANNER);
    }, TIMINGS.BOT_CHALLENGE_DECISION);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, turn, discarded, currentRankIndex, showBanner]);

  // ---------- Переход после result ----------
  useEffect(() => {
    if (phase !== 'result') return;
    const t = setTimeout(() => {
      const pEmpty = playerHand.length === 0;
      const bEmpty = botHand.length === 0;
      const rank = RANKS[currentRankIndex];

      if (pEmpty || bEmpty) {
        const winner = pEmpty ? 'player' : 'bot';
        setLastWinner(winner);
        if (winner === 'player') {
          setCoins(c => c + 1);
          setStreak(s => {
            const ns = s + 1;
            setBestStreak(prev => Math.max(prev, ns));
            return ns;
          });
        } else {
          setStreak(0);
        }
        setPhase('gameOver');
        setMessage(winner === 'player' ? 'Вы победили!' : 'Бот победил.');
        return;
      }

      if (rank === '2') {
        setLastWinner('draw');
        setStreak(0);
        setPhase('draw');
        setMessage('Ничья!');
        return;
      }

      setTurn(t => (t === 'player' ? 'bot' : 'player'));
      setCurrentRankIndex(prev => (prev + 1) % RANKS.length);
      setPhase('declare');
      setDiscarded([]);
      setPeekedCard(null);
      setSelectedCards([]);
    }, TIMINGS.RESULT_PHASE);
    return () => clearTimeout(t);
  }, [phase, playerHand, botHand, currentRankIndex]);

  // ---------- Действия игрока-ходящего ----------
  const toggleCard = (card) => {
    if (phase !== 'play' || turn !== 'player') return;
    setSelectedCards(prev => {
      if (prev.includes(card.code)) return prev.filter(c => c !== card.code);
      if (prev.length >= MAX_DISCARD) return prev;
      return [...prev, card.code];
    });
  };

  const playerDiscard = () => {
    if (selectedCards.length < 1 || selectedCards.length > MAX_DISCARD) return;
    const cards = playerHand.filter(c => selectedCards.includes(c.code));
    setDiscarded(cards);
    setPlayerHand(prev => prev.filter(c => !selectedCards.includes(c.code)));
    setSelectedCards([]);
    setPhase('challenge');
  };

  const playerHonestMove = () => {
    const matching = playerHand.filter(c => c.value === currentRank).slice(0, MAX_DISCARD);
    if (matching.length === 0) return;
    setDiscarded(matching);
    setPlayerHand(prev => prev.filter(c => !matching.some(m => m.code === c.code)));
    setSelectedCards([]);
    setPhase('challenge');
  };

  // ---------- Способности ----------
  const usePeek = () => {
    if (coins < COIN_COST.PEEK || discarded.length === 0 || peekedCard) return;
    setCoins(c => c - COIN_COST.PEEK);
    const random = discarded[Math.floor(Math.random() * discarded.length)];
    setPeekedCard({ code: random.code });
  };

  const useRevealAll = () => {
    const isRevealing = peekedCard?.code === '__ALL__';
    if (coins < COIN_COST.REVEAL_ALL || discarded.length === 0 || isRevealing) return;
    setCoins(c => c - COIN_COST.REVEAL_ALL);
    setPeekedCard({ code: '__ALL__' });
    setTimeout(() => {
      const allMatch = discarded.every(c => c.value === currentRank);
      handleChallenge(!allMatch, discarded, false, currentRank);
    }, TIMINGS.REVEAL_ALL_HOLD);
  };

  const useReplace = () => {
    if (coins < COIN_COST.REPLACE || removedCards.length === 0 || playerHand.length === 0) return;
    setCoins(c => c - COIN_COST.REPLACE);
    const newCard = removedCards[Math.floor(Math.random() * removedCards.length)];
    let idx;
    if (selectedCards.length === 1) {
      idx = playerHand.findIndex(c => c.code === selectedCards[0]);
      if (idx === -1) idx = Math.floor(Math.random() * playerHand.length);
    } else {
      idx = Math.floor(Math.random() * playerHand.length);
    }
    const oldCard = playerHand[idx];
    setPlayerHand(prev => {
      const copy = [...prev];
      copy[idx] = newCard;
      return copy;
    });
    setRemovedCards(prev => {
      const copy = prev.filter(c => c.code !== newCard.code);
      return [...copy, oldCard];
    });
    setSelectedCards(prev => prev.filter(code => code !== oldCard.code));
  };

  const useBlock = () => {
    if (coins < COIN_COST.BLOCK || selectedCards.length === 0) return;
    setCoins(c => c - COIN_COST.BLOCK);
    const cards = playerHand.filter(c => selectedCards.includes(c.code));
    setRemovedCards(prev => [...prev, ...cards]);
    setPlayerHand(prev => prev.filter(c => !selectedCards.includes(c.code)));
    setSelectedCards([]);
    setMessage('Проверка заблокирована. Карты уходят из игры.');
    setPhase('result');
  };

  // ---------- Проверка игроком бота: переворот → пауза → результат ----------
  const playerCheckBot = () => {
    if (phase !== 'challenge' || turn !== 'bot') return;
    if (peekedCard?.code === '__ALL__') return;
    setPeekedCard({ code: '__ALL__' });
    setTimeout(() => {
      handleChallenge(true, discarded, false, currentRank);
    }, TIMINGS.CHECK_REVEAL_PAUSE);
  };

  // ---------- Производные ----------
  const currentRank = RANKS[currentRankIndex];
  const honestCards = playerHand.filter(c => c.value === currentRank);
  const honestToDiscard = honestCards.slice(0, MAX_DISCARD);
  const canHonest = honestCards.length > 0;
  const canDiscard = selectedCards.length >= 1 && selectedCards.length <= MAX_DISCARD;
  const isRevealing = peekedCard?.code === '__ALL__';
  const canPeek = coins >= COIN_COST.PEEK && discarded.length > 0 && !peekedCard;
  const canRevealAll = coins >= COIN_COST.REVEAL_ALL && discarded.length > 0 && !isRevealing;
  const canReplace = coins >= COIN_COST.REPLACE && removedCards.length > 0 && playerHand.length > 0;
  const canBlock = coins >= COIN_COST.BLOCK && selectedCards.length >= 1;

  // ---------- Действия ----------
  const actions = [];
  const abilities = [];

  if (phase === 'play' && turn === 'player') {
    actions.push(
      { label: `Сбросить выбранные (${selectedCards.length})`, onPress: playerDiscard, disabled: !canDiscard },
      { label: `Честный ход (${honestToDiscard.length})`, onPress: playerHonestMove, disabled: !canHonest },
    );
    abilities.push(
      { label: `Заменить карту (${COIN_COST.REPLACE} 🪙)`, onPress: useReplace, disabled: !canReplace },
      { label: `Запретить проверку (${COIN_COST.BLOCK} 🪙)`, onPress: useBlock, disabled: !canBlock },
    );
  }

  if (phase === 'challenge' && turn === 'bot') {
    actions.push(
      { label: 'Верю', onPress: () => handleChallenge(false, discarded, false, currentRank), disabled: isRevealing },
      { label: 'Проверить', onPress: playerCheckBot, disabled: isRevealing },
    );
    abilities.push(
      { label: `Подсмотреть карту (${COIN_COST.PEEK} 🪙)`, onPress: usePeek, disabled: !canPeek },
      { label: `Перевернуть все (${COIN_COST.REVEAL_ALL} 🪙)`, onPress: useRevealAll, disabled: !canRevealAll },
    );
  }

  if (phase === 'gameOver') {
    actions.push({
      label: 'Следующий раунд',
      onPress: () => startRound(lastWinner === 'player' ? 'player' : 'bot'),
    });
  }
  if (phase === 'draw') {
    actions.push({ label: 'Новый раунд', onPress: () => startRound(undefined) });
  }

  // ---------- Рендер: экран загрузки / ошибки ----------
  if (loading || phase === 'init') {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>{message || 'Загрузка...'}</Text>
        {!loading && (
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => startRound(undefined)}
          >
            <Text style={styles.retryText}>Попробовать снова</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const rootStyle = [styles.root, Platform.OS === 'web' && styles.rootWeb];

  const tableFaceUp = (card) => {
    if (peekedCard?.code === '__ALL__') return true;
    if (peekedCard?.code === card.code) return true;
    if (turn === 'player') return true;
    return false;
  };

  return (
    <View style={rootStyle}>
      {hasUpdate && <UpdateBanner onReload={() => window.location.reload()} />}

      <TopBar
        turn={turn}
        coins={coins}
        streak={streak}
        bestStreak={bestStreak}
        currentRankName={RANK_NAMES[currentRank]}
        message={message}
      />

      <ScrollView style={styles.middle} contentContainerStyle={styles.middleContent}>
        <Text style={styles.label}>Рука бота ({botHand.length})</Text>
        <Hand cards={botHand} faceUp={false} size="mini" />

        <Table cards={discarded} faceUpFn={tableFaceUp} />

        <Text style={styles.label}>Ваша рука ({playerHand.length})</Text>
        <Hand
          cards={playerHand}
          faceUp={true}
          selectable={phase === 'play' && turn === 'player'}
          selectedCodes={selectedCards}
          onCardPress={toggleCard}
        />
      </ScrollView>

      <ActionsBar actions={actions} abilities={abilities} />
      <Banner text={banner} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#1a1a2e',
  },
  rootWeb: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#4a4a8a',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  middle: {
    flex: 1,
  },
  middleContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: 20,
    flexGrow: 1,
  },
  label: {
    color: '#aaa',
    marginTop: 4,
    marginBottom: 4,
    fontSize: 12,
  },
});