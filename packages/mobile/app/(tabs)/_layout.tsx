import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PhotoSourceSheet } from "@/src/components/PhotoSourceSheet";
import { AddReportSheet } from "@/src/components/AddReportSheet";
import { getPendingCount } from "@/src/utils/offlineQueue";
import { colors } from "@/src/styles";

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

function icon(focused: boolean, active: IoniconName, inactive: IoniconName) {
  return (
    <Ionicons
      name={focused ? active : inactive}
      size={24}
      color={focused ? colors.primary : "#999"}
    />
  );
}

// ─── Image picker (shared by camera + gallery paths) ─────────────────────────

type ImagePickerModule = typeof import("expo-image-picker");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const getImagePicker = (): ImagePickerModule => require("expo-image-picker");

async function launchPicker(mode: "camera" | "gallery"): Promise<string | null> {
  try {
    const ImagePicker = getImagePicker();
    if (mode === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Camera permission is needed to take photos.");
        return null;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
        exif: true,
      });
      return !result.canceled && result.assets[0] ? result.assets[0].uri : null;
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Photo library permission is needed.");
        return null;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"] as unknown as import("expo-image-picker").MediaType[],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
        exif: true,
      });
      return !result.canceled && result.assets[0] ? result.assets[0].uri : null;
    }
  } catch {
    Alert.alert("Not available", "Photo access is not available in this build.");
    return null;
  }
}

// ─── Prominent FAB-style center button ───────────────────────────────────────

interface AddButtonProps {
  onPress?: ((e: unknown) => void) | null;
  onLongPress?: ((e: unknown) => void) | null;
  pendingCount: number;
}

function AddReportButton({ onPress, onLongPress, pendingCount }: AddButtonProps) {
  return (
    <TouchableOpacity
      style={styles.fabWrap}
      onPress={onPress ?? undefined}
      onLongPress={onLongPress ?? undefined}
      activeOpacity={0.82}
      accessibilityLabel="Add Report"
      accessibilityRole="button"
    >
      <View style={styles.fab}>
        <Ionicons name="camera" size={28} color="#fff" />
      </View>

      {pendingCount > 0 && (
        <View style={styles.fabBadge}>
          <Text style={styles.fabBadgeText}>{pendingCount}</Text>
        </View>
      )}

      <Text style={styles.fabLabel}>Add Report</Text>
    </TouchableOpacity>
  );
}

// ─── Tab layout ──────────────────────────────────────────────────────────────

export default function TabsLayout() {
  const [pendingCount, setPendingCount] = useState(0);
  const [sourceSheetVisible, setSourceSheetVisible] = useState(false);
  const [formSheetVisible, setFormSheetVisible] = useState(false);
  const [formSheetImageUri, setFormSheetImageUri] = useState<string | null>(null);

  useEffect(() => {
    const refresh = async () => {
      const count = await getPendingCount();
      setPendingCount(count);
    };
    void refresh();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => sub.remove();
  }, []);

  // Pick image then open the form sheet directly — no tab navigation needed
  const handleSource = useCallback(async (mode: "camera" | "gallery") => {
    setSourceSheetVisible(false);
    const uri = await launchPicker(mode);
    if (!uri) return;
    setFormSheetImageUri(uri);
    setFormSheetVisible(true);
  }, []);

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: "#999",
          tabBarStyle: styles.tabBar,
          headerShown: true,
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Sightings",
            tabBarLabel: "Feed",
            tabBarIcon: ({ focused }) => icon(focused, "list", "list-outline"),
          }}
        />

        <Tabs.Screen
          name="add"
          options={{
            title: "Add Report",
            tabBarLabel: () => null,
            tabBarIcon: () => null,
            // Intercept: show the photo-source sheet rather than switching tabs
            tabBarButton: (props) => (
              <AddReportButton
                onPress={() => setSourceSheetVisible(true)}
                onLongPress={props.onLongPress}
                pendingCount={pendingCount}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="info"
          options={{
            title: "Information",
            tabBarLabel: "Info",
            tabBarIcon: ({ focused }) =>
              icon(focused, "information-circle", "information-circle-outline"),
          }}
        />
      </Tabs>

      {/* Photo source picker sheet */}
      <PhotoSourceSheet
        visible={sourceSheetVisible}
        onCamera={() => { void handleSource("camera"); }}
        onGallery={() => { void handleSource("gallery"); }}
        onCancel={() => setSourceSheetVisible(false)}
      />

      {/* Full-height form sheet — covers the bottom nav */}
      <AddReportSheet
        visible={formSheetVisible}
        imageUri={formSheetImageUri}
        onClose={() => {
          setFormSheetVisible(false);
          setFormSheetImageUri(null);
        }}
        onChangePhoto={() => {
          setFormSheetVisible(false);
          setFormSheetImageUri(null);
          setSourceSheetVisible(true);
        }}
      />
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const FAB_SIZE = 64;

const styles = StyleSheet.create({
  tabBar: {
    borderTopColor: "#eee",
    borderTopWidth: StyleSheet.hairlineWidth,
    height: 72,
    paddingBottom: 8,
    overflow: "visible",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 8,
  },

  fabWrap: {
    flex: 1,
    alignItems: "center",
    marginTop: -(FAB_SIZE / 2) - 4,
  },

  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 10,
  },

  fabLabel: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: "600",
    marginTop: 4,
    letterSpacing: 0.2,
  },

  fabBadge: {
    position: "absolute",
    top: 0,
    right: "28%",
    backgroundColor: "#ef4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  fabBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
});
