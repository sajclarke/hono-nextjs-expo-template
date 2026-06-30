import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { useNetInfo } from "@react-native-community/netinfo";
import { Form } from "./Form";
import {
  analyzePhoto,
  makeInitialSteps,
  type AnalysisResult,
  type AnalysisStep,
} from "@/src/utils/mockAnalysis";
import { enqueue, flush } from "@/src/utils/offlineQueue";
import { colors } from "@/src/styles";

const SCREEN_HEIGHT = Dimensions.get("window").height;

type Phase = "analyzing" | "form";

// ─── Step item ────────────────────────────────────────────────────────────────

function StepItem({ step, index }: { step: AnalysisStep; index: number }) {
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (step.status === "running") {
      Animated.loop(
        Animated.timing(spinAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ).start();
    } else {
      spinAnim.stopAnimation();
      spinAnim.setValue(0);
    }
  }, [step.status, spinAnim]);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  const dotColor =
    step.status === "done" ? colors.success :
    step.status === "failed" ? colors.danger :
    step.status === "running" ? colors.primary : "#ccc";

  return (
    <Animated.View
      style={[
        styles.stepRow,
        { opacity: step.status === "pending" ? 0.4 : 1 },
        index > 0 && styles.stepRowBorder,
      ]}
    >
      <View style={[styles.stepDot, { backgroundColor: dotColor }]} />
      <View style={styles.stepContent}>
        <Text style={styles.stepLabel}>{step.label}</Text>
        {step.result ? (
          <Text style={[styles.stepResult, step.status === "failed" && { color: colors.danger }]}>
            {step.result}
          </Text>
        ) : null}
      </View>
      <View style={styles.stepStatus}>
        {step.status === "running" && (
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <ActivityIndicator size="small" color={colors.primary} />
          </Animated.View>
        )}
        {step.status === "done" && (
          <Ionicons name="checkmark-circle" size={20} color={colors.success} />
        )}
        {step.status === "failed" && (
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
        )}
      </View>
    </Animated.View>
  );
}

// ─── Analysing overlay ────────────────────────────────────────────────────────

function AnalyzingScreen({ imageUri, steps }: { imageUri: string; steps: AnalysisStep[] }) {
  const doneCount = steps.filter((s) => s.status !== "pending").length;
  const progress = doneCount / steps.length;

  return (
    <View style={styles.analyzingContainer}>
      <Image source={{ uri: imageUri }} style={styles.analyzingImage} />
      <View style={styles.analyzingCard}>
        <Text style={styles.analyzingTitle}>Analysing your photo</Text>
        <Text style={styles.analyzingSubtitle}>Please wait a moment…</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <View>
          {steps.map((step, i) => (
            <StepItem key={step.id} step={step} index={i} />
          ))}
        </View>
      </View>
    </View>
  );
}

// ─── Sheet ────────────────────────────────────────────────────────────────────

interface Props {
  visible: boolean;
  imageUri: string | null;
  onClose: () => void;
  onChangePhoto: () => void;
}

export function AddReportSheet({ visible, imageUri, onClose, onChangePhoto }: Props) {
  const netInfo = useNetInfo();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const [phase, setPhase] = useState<Phase>("analyzing");
  const [analysisSteps, setAnalysisSteps] = useState<AnalysisStep[]>(makeInitialSteps());
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  // Slide-up / slide-down animation
  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 22,
        stiffness: 200,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 260,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  // Run analysis when the sheet opens with a new image
  useEffect(() => {
    if (!visible || !imageUri) return;
    setPhase("analyzing");
    setAnalysisSteps(makeInitialSteps());
    setAnalysisResult(null);

    void (async () => {
      const result = await analyzePhoto(imageUri, setAnalysisSteps);
      setAnalysisResult(result);
      await new Promise<void>((r) => setTimeout(r, 600));
      setPhase("form");
    })();
  // Re-run whenever a new imageUri is supplied while the sheet is open
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUri, visible]);

  // Flush offline queue when sheet opens and we're connected
  useEffect(() => {
    if (!visible || !netInfo.isConnected) return;
    void flush().then((count) => {
      if (count > 0) {
        Toast.show({
          type: "success",
          text1: `${count} offline report${count === 1 ? "" : "s"} synced`,
        });
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, netInfo.isConnected]);

  const handleSubmit = useCallback(
    async (payload: Parameters<React.ComponentProps<typeof Form>["onSubmit"]>[0]) => {
      if (!netInfo.isConnected) {
        await enqueue({
          text: payload.text,
          latitude: payload.latitude,
          longitude: payload.longitude,
          numberTotal: payload.numberTotal,
          secondaryAttribute: payload.secondaryAttribute,
          notes: payload.notes,
        });
        Toast.show({
          type: "info",
          text1: "Saved offline",
          text2: "Report will sync when you reconnect.",
        });
        onClose();
        return;
      }

      // Fake network request (dummy data — swap for api.post("/reports", payload) later)
      await new Promise<void>((r) => setTimeout(r, 600));
      Toast.show({
        type: "success",
        text1: "Sighting submitted!",
        text2: "Thank you for your report.",
      });
      onClose();
    },
    [netInfo.isConnected, onClose],
  );

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}
        >
          {/* Handle bar + close button */}
          <View style={styles.sheetHeader}>
            <View style={styles.handle} />
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <KeyboardAvoidingView
            style={styles.keyboardView}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            {phase === "analyzing" && imageUri ? (
              <AnalyzingScreen imageUri={imageUri} steps={analysisSteps} />
            ) : (
              <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Form
                  analysisResult={analysisResult}
                  initialImageUri={imageUri}
                  onChangePhoto={onChangePhoto}
                  onSubmit={handleSubmit}
                />

                <TouchableOpacity
                  style={styles.discardBtn}
                  onPress={onClose}
                >
                  <Text style={styles.discardText}>Discard</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    height: SCREEN_HEIGHT * 0.94,
    backgroundColor: colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 20,
  },
  sheetHeader: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#ddd",
    marginBottom: 8,
  },
  closeBtn: {
    position: "absolute",
    right: 16,
    top: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  keyboardView: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 48,
  },
  discardBtn: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 10,
  },
  discardText: {
    fontSize: 14,
    color: "#999",
  },

  // Analysing screen
  analyzingContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  analyzingImage: {
    width: "100%",
    height: 220,
    resizeMode: "cover",
  },
  analyzingCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 24,
  },
  analyzingTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 4,
  },
  analyzingSubtitle: {
    fontSize: 14,
    color: "#888",
    marginBottom: 16,
  },
  progressTrack: {
    height: 4,
    backgroundColor: "#f0f0f0",
    borderRadius: 2,
    marginBottom: 24,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 2,
  },

  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
  },
  stepRowBorder: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepContent: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1a1a1a",
  },
  stepResult: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  stepStatus: {
    width: 24,
    alignItems: "center",
  },
});
