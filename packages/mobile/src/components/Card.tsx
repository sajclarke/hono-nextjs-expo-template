import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { Report } from "@app/shared";
import { colors, STATUS_COLORS } from "@/src/styles";

export function Card({ item }: { item: Report }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/details/${item.id}`)}
      activeOpacity={0.75}
    >
      {/* Count + status badge */}
      <View style={styles.row}>
        <View style={styles.countRow}>
          <Ionicons name="paw" size={16} color={colors.text} />
          <Text style={styles.count}>
            {item.numberTotal} item{item.numberTotal !== 1 ? "s" : ""}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: STATUS_COLORS[item.status] ?? "#888" },
          ]}
        >
          <Text style={styles.badgeText}>{item.status}</Text>
        </View>
      </View>

      {/* Location */}
      <View style={styles.iconRow}>
        <Ionicons name="location-sharp" size={13} color={colors.textSecondary} />
        <Text style={styles.address} numberOfLines={1}>
          {item.text}
        </Text>
      </View>

      {/* Babies + notes */}
      {item.secondaryAttribute === "Yes" && (
        <View style={styles.iconRow}>
          <Ionicons name="heart" size={13} color={colors.textSecondary} />
          <Text style={styles.metaText}>Secondary attribute observed</Text>
        </View>
      )}
      {item.notes ? (
        <Text style={styles.notes} numberOfLines={2}>
          {item.notes}
        </Text>
      ) : null}

      {/* Photo thumbnail */}
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
      ) : null}

      {/* Date */}
      <Text style={styles.date}>
        {new Date(item.createdAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  count: { fontSize: 16, fontWeight: "700", color: colors.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  address: { fontSize: 13, color: colors.textSecondary, flex: 1 },
  metaText: { fontSize: 13, color: colors.textSecondary },
  notes: { fontSize: 13, color: colors.textSecondary, fontStyle: "italic" },
  thumbnail: {
    width: "100%",
    height: 160,
    borderRadius: 8,
    resizeMode: "cover",
    marginTop: 4,
  },
  date: { fontSize: 12, color: "#aaa" },
});
