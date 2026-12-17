import React from 'react';
import { Image, TouchableOpacity, View, StyleSheet } from 'react-native';
import { CARD_BACK_URI } from '../constants';

const SIZES = {
	mini: { width: 24, height: 36 },
	small: { width: 36, height: 54 },
	normal: { width: 52, height: 78 },
	large: { width: 68, height: 102 },
};

/**
 * Одна карта.
 * props:
 *   card       — объект карты из API { code, image, value, suit }
 *   faceUp     — показывать лицом вверх (true) или рубашкой (false)
 *   clickable  — можно ли кликнуть
 *   selected   — подсвечена ли (зелёная рамка)
 *   onPress    — обработчик клика
 *   size       — 'mini' | 'small' | 'normal' | 'large'
 */
export default function Card({
	card,
	faceUp = true,
	clickable = false,
	selected = false,
	onPress,
	size = 'normal',
}) {
	const dims = SIZES[size] || SIZES.normal;
	const uri = faceUp && card?.image ? card.image : CARD_BACK_URI;

	const image = (
		<Image
			source={{ uri }}
			style={{ width: dims.width, height: dims.height, borderRadius: 4 }}
		/>
	);

	const containerStyle = [styles.container, selected && styles.selected];

	if (clickable) {
		return (
			<TouchableOpacity
				onPress={onPress}
				activeOpacity={0.7}
				style={containerStyle}
				disabled={!onPress}
			>
				{image}
			</TouchableOpacity>
		);
	}

	return <View style={containerStyle}>{image}</View>;
}

const styles = StyleSheet.create({
	container: {
		margin: 2,
		borderWidth: 2,
		borderColor: 'transparent',
		borderRadius: 6,
	},
	selected: {
		borderColor: '#00ff00',
	},
});