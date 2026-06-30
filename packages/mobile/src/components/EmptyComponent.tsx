import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/src/styles";

export function EmptyComponent({ message = "No sightings yet" }: { message?: string }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name="paw-outline" size={48} color={colors.primary} />
      </View>
      <Text style={styles.text}>{message}</Text>
      <Text style={styles.sub}>
        Tap "Add Report" to report a new report
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    gap: 8,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  text: { fontSize: 17, fontWeight: "600", color: colors.text },
  sub: { fontSize: 14, color: colors.textSecondary, textAlign: "center", paddingHorizontal: 32 },
});
