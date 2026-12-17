import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

/**
 * Нижняя панель действий. Принимает массивы действий и способностей.
 * Каждое: { label, onPress, disabled? }
 */
export default function ActionsBar({ actions = [], abilities = [] }) {
	if (actions.length === 0 && abilities.length === 0) return null;

	return (
		<View style={styles.bar}>
			{actions.length > 0 && (
				<View style={styles.row}>
					{actions.map((a, i) => (
						<TouchableOpacity
							key={i}
							style={[styles.button, a.disabled && styles.disabled]}
							onPress={a.onPress}
							disabled={a.disabled}
							activeOpacity={0.7}
						>
							<Text style={styles.buttonText}>{a.label}</Text>
						</TouchableOpacity>
					))}
				</View>
			)}
			{abilities.length > 0 && (
				<View style={styles.row}>
					{abilities.map((a, i) => (
						<TouchableOpacity
							key={i}
							style={[styles.ability, a.disabled && styles.disabled]}
							onPress={a.onPress}
							disabled={a.disabled}
							activeOpacity={0.7}
						>
							<Text style={styles.abilityText}>{a.label}</Text>
						</TouchableOpacity>
					))}
				</View>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	bar: {
		paddingHorizontal: 8,
		paddingVertical: 10,
		backgroundColor: '#16162a',
		borderTopWidth: 1,
		borderTopColor: '#333',
	},
	row: {
		flexDirection: 'row',
		justifyContent: 'center',
		flexWrap: 'wrap',
		gap: 8,
		marginBottom: 6,
	},
	button: {
		backgroundColor: '#4a4a8a',
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 8,
	},
	buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
	ability: {
		backgroundColor: '#333',
		paddingHorizontal: 10,
		paddingVertical: 8,
		borderRadius: 6,
	},
	abilityText: { color: '#ddd', fontSize: 12 },
	disabled: { opacity: 0.4 },
});