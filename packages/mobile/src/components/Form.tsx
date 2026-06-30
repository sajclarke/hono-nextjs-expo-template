import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import type { Report } from "@app/shared";
import { NumberStepper } from "./NumberStepper";
import { UploadProgress } from "./UploadProgress";
import { useLocation } from "@/src/hooks/useLocation";
import { colors, shared, STATUS_COLORS } from "@/src/styles";
import type { AnalysisResult } from "@/src/utils/mockAnalysis";

// ─── Public types ────────────────────────────────────────────────────────────

export interface ReportFormPayload {
  text: string;
  latitude: number;
  longitude: number;
  numberTotal: number;
  secondaryAttribute: "Yes" | "No";
  notes?: string;
  imageUrl?: string;
  status?: Report["status"];
}

interface FormProps {
  /** Present in edit mode — all fields pre-populated from this report. */
  reportItem?: Report;
  /** Present in add mode when a photo was analysed — pre-populates count + location. */
  analysisResult?: AnalysisResult | null;
  /** Local image URI from the camera/gallery picker (add mode only). */
  initialImageUri?: string | null;
  /** Shown as a "Change photo" link beneath the preview. */
  onChangePhoto?: () => void;
  /** Called after all validation and (if applicable) photo upload succeeds. */
  onSubmit: (payload: ReportFormPayload) => Promise<void>;
}

// ─── Status chip row (edit mode only) ───────────────────────────────────────

const STATUSES = ["new", "acknowledged", "assigned", "resolved"] as const;

function StatusChips({
  value,
  onChange,
}: {
  value: Report["status"];
  onChange: (s: Report["status"]) => void;
}) {
  return (
    <View style={styles.statusRow}>
      {STATUSES.map((s) => (
        <TouchableOpacity
          key={s}
          style={[
            styles.chip,
            value === s && { backgroundColor: STATUS_COLORS[s] ?? "#888" },
          ]}
          onPress={() => onChange(s)}
        >
          <Text
            style={[styles.chipText, value === s && styles.chipTextActive]}
          >
            {s}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Main Form ───────────────────────────────────────────────────────────────

export function Form({
  reportItem,
  analysisResult,
  initialImageUri,
  onChangePhoto,
  onSubmit,
}: FormProps) {
  const isEdit = !!reportItem;
  const { getLocation, loading: locLoading } = useLocation();

  // Initialise all fields from reportItem (edit) or analysisResult (add) or defaults
  const [locText, setLocText] = useState(
    reportItem?.text ?? analysisResult?.location?.address ?? "",
  );
  const [latitude, setLatitude] = useState<number | null>(
    reportItem?.latitude ?? analysisResult?.location?.latitude ?? null,
  );
  const [longitude, setLongitude] = useState<number | null>(
    reportItem?.longitude ?? analysisResult?.location?.longitude ?? null,
  );
  const [numberTotal, setNumberTotal] = useState(
    reportItem?.numberTotal ?? analysisResult?.monkeyCount ?? 1,
  );
  const [secondaryAttribute, setSecondaryAttribute] = useState<"Yes" | "No">(
    reportItem?.secondaryAttribute ?? "No",
  );
  const [notes, setNotes] = useState(reportItem?.notes ?? "");
  const [status, setStatus] = useState<Report["status"]>(
    reportItem?.status ?? "new",
  );
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const detectLocation = useCallback(async () => {
    const result = await getLocation();
    if (result) {
      setLocText(result.address);
      setLatitude(result.latitude);
      setLongitude(result.longitude);
    } else {
      Alert.alert(
        "Location unavailable",
        "Could not get your current location. Please enter it manually.",
      );
    }
  }, [getLocation]);

  const handleSubmit = useCallback(async () => {
    if (!locText.trim()) {
      Alert.alert("Location required", "Please enter or detect a location.");
      return;
    }
    if (latitude === null || longitude === null) {
      Alert.alert(
        "Coordinates required",
        "Tap 'Detect My Location' or check that location permission is granted.",
      );
      return;
    }

    setSubmitting(true);
    setUploadProgress(0);

    try {
      // Simulate photo upload (dummy data — replace with real api.upload later)
      let imageUrl: string | undefined = reportItem?.imageUrl ?? undefined;
      if (initialImageUri) {
        for (let p = 0.25; p <= 1; p += 0.25) {
          setUploadProgress(p);
          await new Promise<void>((r) => setTimeout(r, 120));
        }
        imageUrl = initialImageUri;
      }

      await onSubmit({
        text: locText.trim(),
        latitude,
        longitude,
        numberTotal,
        secondaryAttribute,
        notes: notes.trim() || undefined,
        imageUrl,
        status: isEdit ? status : undefined,
      });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Submission failed",
        text2: e instanceof Error ? e.message : "",
      });
    } finally {
      setSubmitting(false);
    }
  }, [
    locText,
    latitude,
    longitude,
    numberTotal,
    secondaryAttribute,
    notes,
    status,
    isEdit,
    initialImageUri,
    reportItem?.imageUrl,
    onSubmit,
  ]);

  // Determine which photo to show (new local URI takes priority over remote URL)
  const photoSource = initialImageUri ?? reportItem?.imageUrl ?? null;

  // Analysis banner flags (add mode only)
  const showBanner = !isEdit && analysisResult != null;
  const detected = analysisResult?.monkeyDetected ?? false;
  const confidence = analysisResult?.confidence ?? 0;

  return (
    <>
      {/* ── Analysis banner ──────────────────────────────────────────── */}
      {showBanner && (
        <View
          style={[
            styles.banner,
            detected ? styles.bannerGreen : styles.bannerOrange,
          ]}
        >
          <Ionicons
            name={detected ? "checkmark-circle" : "warning"}
            size={20}
            color={detected ? colors.success : "#d97706"}
          />
          <View style={styles.bannerBody}>
            <Text
              style={[
                styles.bannerTitle,
                { color: detected ? colors.success : "#d97706" },
              ]}
            >
              {detected
                ? `Monkey detected · ${Math.round(confidence * 100)}% confidence`
                : "No monkey detected in photo"}
            </Text>
            <Text style={styles.bannerSub}>
              Values pre-filled below — review and correct if needed
            </Text>
          </View>
        </View>
      )}

      {/* ── Photo preview ─────────────────────────────────────────────── */}
      {photoSource != null && (
        <View style={styles.section}>
          <Image source={{ uri: photoSource }} style={styles.preview} />
          {uploadProgress > 0 && uploadProgress < 1 && (
            <UploadProgress pct={uploadProgress} />
          )}
          {onChangePhoto && (
            <TouchableOpacity
              style={styles.changePhotoBtn}
              onPress={onChangePhoto}
            >
              <Ionicons
                name="camera-outline"
                size={14}
                color={colors.primary}
              />
              <Text style={styles.changePhotoText}>Change photo</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ── Location ──────────────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={shared.label}>
          Location *
          {!isEdit && analysisResult?.location != null && (
            <Text style={styles.prefilled}> · pre-filled</Text>
          )}
        </Text>
        <TextInput
          style={shared.input}
          placeholder="Describe the location"
          value={locText}
          onChangeText={setLocText}
          placeholderTextColor="#aaa"
        />
        {latitude !== null && (
          <Text style={styles.coords}>
            {latitude.toFixed(5)}, {longitude?.toFixed(5)}
          </Text>
        )}
        <TouchableOpacity
          style={[styles.gpsBtn, locLoading && styles.disabled]}
          onPress={() => { void detectLocation(); }}
          disabled={locLoading}
        >
          {locLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <View style={styles.gpsBtnContent}>
              <Ionicons name="location-sharp" size={16} color="#fff" />
              <Text style={styles.gpsBtnText}>Detect My Location</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Count ─────────────────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={shared.label}>
          Number of Monkeys *
          {!isEdit && analysisResult?.monkeyCount != null && (
            <Text style={styles.prefilled}> · pre-filled</Text>
          )}
        </Text>
        <NumberStepper value={numberTotal} onChange={setNumberTotal} />
      </View>

      {/* ── Babies ────────────────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={shared.label}>Babies Observed?</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>
            {secondaryAttribute === "Yes" ? "Yes" : "No"}
          </Text>
          <Switch
            value={secondaryAttribute === "Yes"}
            onValueChange={(v) => setSecondaryAttribute(v ? "Yes" : "No")}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* ── Status (edit mode only) ────────────────────────────────────── */}
      {isEdit && (
        <View style={styles.section}>
          <Text style={shared.label}>Status</Text>
          <StatusChips value={status} onChange={setStatus} />
        </View>
      )}

      {/* ── Notes ─────────────────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={shared.label}>Notes (optional)</Text>
        <TextInput
          style={[shared.input, styles.notesInput]}
          placeholder="Any additional observations…"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholderTextColor="#aaa"
        />
      </View>

      {/* ── Submit ────────────────────────────────────────────────────── */}
      <TouchableOpacity
        style={[shared.button, submitting && styles.disabled]}
        onPress={() => { void handleSubmit(); }}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={shared.buttonText}>
            {isEdit ? "Save Changes" : "Submit Sighting"}
          </Text>
        )}
      </TouchableOpacity>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  section: { marginBottom: 20 },

  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  bannerGreen: { backgroundColor: "#f0fdf4" },
  bannerOrange: { backgroundColor: "#fffbeb" },
  bannerBody: { flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: "700" },
  bannerSub: { fontSize: 12, color: "#666", marginTop: 2 },
  prefilled: { fontSize: 11, color: colors.primary, fontWeight: "500" },

  preview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    resizeMode: "cover",
  },
  changePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    alignSelf: "center",
  },
  changePhotoText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "600",
  },

  gpsBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  gpsBtnContent: { flexDirection: "row", alignItems: "center", gap: 6 },
  gpsBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  coords: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },

  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: { fontSize: 15, color: colors.text },

  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: "600" },
  chipTextActive: { color: "#fff" },

  notesInput: { height: 80 },
  disabled: { opacity: 0.6 },
});
