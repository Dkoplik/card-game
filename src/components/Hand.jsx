import React from 'react';
import { View, StyleSheet } from 'react-native';
import Card from './Card';

/**
 * Набор карт (рука игрока, рука бота или стол).
 * props:
 *   cards         — массив карт
 *   faceUp        — все карты открыты или закрыты (boolean)
 *   faceUpFn      — функция (card) => boolean, если открытость зависит от карты
 *   selectable    — можно ли выбирать карты (кликабельны)
 *   selectedCodes — массив code выбранных карт
 *   onCardPress   — обработчик клика по карте
 *   size          — размер карт
 */
export default function Hand({
	cards,
	faceUp = true,
	faceUpFn,
	selectable = false,
	selectedCodes = [],
	onCardPress,
	size = 'normal',
	style,
}) {
	if (!cards || cards.length === 0) return null;

	return (
		<View style={[styles.hand, style]}>
			{cards.map((card, i) => {
				const isFaceUp = faceUpFn ? faceUpFn(card) : faceUp;
				return (
					<Card
						key={card.code || `${card.value}-${card.suit}-${i}`}
						card={card}
						faceUp={isFaceUp}
						clickable={selectable}
						selected={selectedCodes.includes(card.code)}
						onPress={() => onCardPress && onCardPress(card)}
						size={size}
					/>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	hand: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		justifyContent: 'center',
	},
});