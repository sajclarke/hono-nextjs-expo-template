import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "@/src/styles";

interface Props {
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
}

export function NumberStepper({ value, min = 1, max = 999, onChange }: Props) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.btn, value <= min && styles.btnDisabled]}
        onPress={() => { if (value > min) onChange(value - 1); }}
        disabled={value <= min}
      >
        <Text style={styles.btnText}>−</Text>
      </TouchableOpacity>
      <Text style={styles.value}>{value}</Text>
      <TouchableOpacity
        style={[styles.btn, value >= max && styles.btnDisabled]}
        onPress={() => { if (value < max) onChange(value + 1); }}
        disabled={value >= max}
      >
        <Text style={styles.btnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 16 },
  btn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  btnDisabled: { backgroundColor: colors.border },
  btnText: { color: "#fff", fontSize: 20, fontWeight: "600", lineHeight: 22 },
  value: { fontSize: 20, fontWeight: "700", color: colors.text, minWidth: 36, textAlign: "center" },
});
