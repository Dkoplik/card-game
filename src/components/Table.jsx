import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Hand from './Hand';

/**
 * Игровой стол — постоянное место фиксированной высоты.
 * Карты на столе изначально рубашкой вверх; открываются по faceUpFn.
 */
export default function Table({ cards, faceUpFn, emptyText = 'Стол пуст' }) {
	return (
		<View style={styles.table}>
			{cards && cards.length > 0 ? (
				<Hand cards={cards} faceUpFn={faceUpFn} />
			) : (
				<Text style={styles.empty}>{emptyText}</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	table: {
		minHeight: 140,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: 'rgba(255,255,255,0.05)',
		borderRadius: 8,
		marginVertical: 8,
		padding: 8,
	},
	empty: {
		color: '#666',
		fontStyle: 'italic',
	},
});