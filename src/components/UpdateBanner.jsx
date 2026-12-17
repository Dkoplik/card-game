import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function UpdateBanner({ onReload }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>Доступно обновление</Text>
      <TouchableOpacity onPress={onReload} style={styles.button}>
        <Text style={styles.buttonText}>Перезагрузить</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    backgroundColor: "#ffcc00",
    padding: 10,
    justifyContent: "space-between",
    alignItems: "center",
  },
  text: { fontWeight: "bold" },
  button: {
    backgroundColor: "#000",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  buttonText: { color: "#fff" },
});
