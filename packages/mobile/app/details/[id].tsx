import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import type { Report } from "@app/shared";
import { api } from "@/src/utils/api";
import { Form } from "@/src/components/Form";
import {
  MOCK_REPORT_MAP,
  mockDeleteReport,
  mockUpdateReport,
} from "@/src/mocks/reports";
import { colors, shared, STATUS_COLORS } from "@/src/styles";
import { useAuthContext } from "@/src/providers/AuthProvider";

const USE_MOCK = true;

function formatReportedDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

async function openMap(latitude: number, longitude: number, label: string) {
  const encoded = encodeURIComponent(label);
  const url =
    Platform.OS === "ios"
      ? `maps://?ll=${latitude},${longitude}&q=${encoded}`
      : `geo:${latitude},${longitude}?q=${encoded}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    // Fallback to Google Maps in the browser
    await Linking.openURL(
      `https://www.google.com/maps?q=${latitude},${longitude}`,
    );
  }
}

export default function DetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuthContext();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    void (async () => {
      if (USE_MOCK) {
        const mock = MOCK_REPORT_MAP[id];
        if (mock) {
          setReport(mock);
          setLoading(false);
          return;
        }
      }
      try {
        const data = await api.get<Report>(`/reports/${id}`);
        setReport(data);
      } catch {
        Toast.show({ type: "error", text1: "Failed to load report" });
        router.back();
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function confirmDelete() {
    Alert.alert("Delete Sighting", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          if (USE_MOCK) {
            mockDeleteReport(id);
            Toast.show({ type: "success", text1: "Sighting deleted" });
            router.replace("/(tabs)/");
            return;
          }
          void api
            .delete(`/reports/${id}`)
            .then(() => {
              Toast.show({ type: "success", text1: "Sighting deleted" });
              router.replace("/(tabs)/");
            })
            .catch(() =>
              Toast.show({ type: "error", text1: "Delete failed" }),
            );
        },
      },
    ]);
  }

  // Header title: just "6 monkeys" — no status
  const headerTitle = report
    ? `${report.numberTotal} monkey${report.numberTotal !== 1 ? "s" : ""}`
    : "Sighting";

  // In mock mode every report is editable so the full UI can be exercised.
  // In production this restricts to the report's owner.
  const isOwner =
    USE_MOCK ||
    !!(session?.user.id && report && session.user.id === report.userId);

  const commonHeaderOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: colors.primary },
    headerTintColor: "#fff",
    headerTitleStyle: { fontWeight: "700" as const },
    // Custom back button: chevron + Feed list icon instead of "(tabs)" text
    headerLeft: () => (
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="chevron-back" size={22} color="#fff" />
        <Ionicons name="list" size={20} color="#fff" />
      </TouchableOpacity>
    ),
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <Stack.Screen options={{ ...commonHeaderOptions, title: "Sighting" }} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </>
    );
  }

  if (!report) return null;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen
        options={{
          ...commonHeaderOptions,
          title: headerTitle,
          headerRight:
            isOwner && !editing
              ? () => (
                  <TouchableOpacity
                    onPress={() => setEditing(true)}
                    style={{ paddingLeft: 8 }}
                  >
                    <Text style={styles.headerBtn}>Edit</Text>
                  </TouchableOpacity>
                )
              : undefined,
        }}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {editing ? (
          // ── Edit form ────────────────────────────────────────────────────
          <>
            <Form
              reportItem={report}
              onSubmit={async (payload) => {
                if (USE_MOCK) {
                  mockUpdateReport(id, {
                    text: payload.text,
                    latitude: payload.latitude,
                    longitude: payload.longitude,
                    numberTotal: payload.numberTotal,
                    secondaryAttribute: payload.secondaryAttribute,
                    notes: payload.notes ?? null,
                    status: payload.status ?? report.status,
                    imageUrl: payload.imageUrl,
                  });
                } else {
                  await api.patch(`/reports/${id}`, payload);
                }
                setReport((prev) =>
                  prev
                    ? {
                        ...prev,
                        text: payload.text,
                        latitude: payload.latitude,
                        longitude: payload.longitude,
                        numberTotal: payload.numberTotal,
                        secondaryAttribute: payload.secondaryAttribute,
                        notes: payload.notes ?? null,
                        status: payload.status ?? prev.status,
                      }
                    : prev,
                );
                Toast.show({ type: "success", text1: "Sighting updated" });
                setEditing(false);
              }}
            />
            <TouchableOpacity
              style={[shared.buttonOutline, { marginTop: 8 }]}
              onPress={() => setEditing(false)}
            >
              <Text style={shared.buttonOutlineText}>Cancel</Text>
            </TouchableOpacity>
            {isOwner && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteBtnText}>Delete Sighting</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          // ── Read-only view ───────────────────────────────────────────────
          <>
            {/* Status badge */}
            <View
              style={[
                styles.badge,
                { backgroundColor: STATUS_COLORS[report.status] ?? "#888" },
              ]}
            >
              <Text style={styles.badgeText}>
                {report.status.toUpperCase()}
              </Text>
            </View>

            {/* Reported date — displayed here, friendly format with AM/PM */}
            <View style={styles.reportedRow}>
              <Ionicons
                name="time-outline"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.reportedDate}>
                {formatReportedDate(report.createdAt)}
              </Text>
            </View>

            {/* Photo */}
            {report.imageUrl ? (
              <Image
                source={{ uri: report.imageUrl }}
                style={styles.image}
                resizeMode="cover"
              />
            ) : null}

            {/* Location */}
            <View style={styles.field}>
              <View style={styles.fieldHeader}>
                <Text style={shared.label}>Location</Text>
                <TouchableOpacity
                  style={styles.mapLink}
                  onPress={() =>
                    void openMap(
                      report.latitude,
                      report.longitude,
                      report.text,
                    )
                  }
                >
                  <Ionicons
                    name="map-outline"
                    size={13}
                    color={colors.primary}
                  />
                  <Text style={styles.mapLinkText}>Show on Map</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.iconRow}>
                <Ionicons
                  name="location-sharp"
                  size={15}
                  color={colors.text}
                />
                <Text style={styles.value}>{report.text}</Text>
              </View>
              <Text style={styles.coords}>
                {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </Text>
            </View>

            {/* Monkeys */}
            <View style={styles.field}>
              <Text style={shared.label}>Monkeys</Text>
              <View style={styles.iconRow}>
                <Ionicons name="paw" size={15} color={colors.text} />
                <Text style={styles.value}>{report.numberTotal}</Text>
              </View>
            </View>

            {/* Babies */}
            <View style={styles.field}>
              <Text style={shared.label}>Babies Observed</Text>
              {report.secondaryAttribute === "Yes" ? (
                <View style={styles.iconRow}>
                  <Ionicons name="heart" size={15} color={colors.text} />
                  <Text style={styles.value}>Yes</Text>
                </View>
              ) : (
                <Text style={styles.value}>No</Text>
              )}
            </View>

            {/* Notes */}
            {report.notes ? (
              <View style={styles.field}>
                <Text style={shared.label}>Notes</Text>
                <Text style={styles.value}>{report.notes}</Text>
              </View>
            ) : null}

            {isOwner && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteBtnText}>Delete Sighting</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 60 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingRight: 8,
  },
  headerBtn: { color: "#fff", fontSize: 15, fontWeight: "600" },

  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },

  reportedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 16,
  },
  reportedDate: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  image: { width: "100%", height: 210, borderRadius: 12, marginBottom: 24 },

  field: { marginBottom: 22 },

  fieldHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  mapLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  mapLinkText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "600",
  },

  iconRow: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  value: { fontSize: 15, color: colors.text, lineHeight: 22, flex: 1 },
  coords: { fontSize: 12, color: "#aaa", marginTop: 4, marginLeft: 21 },

  deleteBtn: { marginTop: 24, alignItems: "center", paddingVertical: 8 },
  deleteBtnText: { color: colors.danger, fontSize: 14, fontWeight: "600" },
});
