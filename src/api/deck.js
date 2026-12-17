const BASE = "https://deckofcardsapi.com/api";

export async function createShuffledDeck() {
  const res = await fetch(`${BASE}/deck/new/shuffle/?deck_count=1`);
  const data = await res.json();
  return data.deck_id;
}

export async function drawCards(deckId, count) {
  const res = await fetch(`${BASE}/deck/${deckId}/draw/?count=${count}`);
  const data = await res.json();
  return data.cards; // массив { code, value, suit, image }
}
