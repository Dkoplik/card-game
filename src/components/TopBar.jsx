import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Верхняя информационная панель: чей ход, монеты, стрик, текущий номинал, сообщение.
 */
export default function TopBar({ turn, coins, streak, bestStreak, currentRankName, message }) {
	return (
		<View style={styles.bar}>
			<View style={styles.row}>
				<Text style={styles.turn}>Ход: {turn === 'player' ? 'Игрок' : 'Бот'}</Text>
			</View>
			<View style={styles.row}>
				<Text style={styles.stat}>🪙 {coins}</Text>
				<Text style={styles.stat}>🔥 {streak}</Text>
				<Text style={styles.stat}>🏆 {bestStreak}</Text>
				{currentRankName ? (
					<Text style={styles.rank}>Номинал: {currentRankName}</Text>
				) : null}
			</View>
			{message ? (
				<Text style={styles.message} numberOfLines={2}>{message}</Text>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	bar: {
		paddingHorizontal: 12,
		paddingVertical: 8,
		backgroundColor: '#16162a',
		borderBottomWidth: 1,
		borderBottomColor: '#333',
	},
	row: {
		flexDirection: 'row',
		justifyContent: 'center',
		alignItems: 'center',
		gap: 12,
		marginBottom: 4,
	},
	turn: { fontSize: 16, fontWeight: '700', color: '#ffcc00' },
	stat: { color: '#ccc', fontSize: 13 },
	rank: { color: '#0ff', fontSize: 13, fontWeight: '600' },
	message: {
		color: '#ffcc00',
		fontSize: 12,
		textAlign: 'center',
		marginTop: 4,
		minHeight: 16,
	},
});