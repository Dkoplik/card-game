import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';

/**
 * Полноэкранный баннер. Показывается, пока text не null.
 */
export default function Banner({ text }) {
	return (
		<Modal transparent visible={!!text} animationType="fade" onRequestClose={() => { }}>
			<View style={styles.overlay}>
				<Text style={styles.text}>{text || ''}</Text>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: 'rgba(0,0,0,0.8)',
		justifyContent: 'center',
		alignItems: 'center',
	},
	text: { color: '#fff', fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
});