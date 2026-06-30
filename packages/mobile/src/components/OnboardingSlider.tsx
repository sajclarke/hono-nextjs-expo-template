import { useCallback, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewToken,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/src/styles";

const { width: W } = Dimensions.get("window");

// ─── Styles (declared first so illustration components can reference them) ────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#fff",
  },

  topBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    alignItems: "flex-end",
    height: 48,
  },
  skipBtn: { padding: 8 },
  skipText: { fontSize: 15, color: colors.textSecondary, fontWeight: "600" },

  list: { flex: 1 },

  slide: {
    width: W,
    flex: 1,
    paddingHorizontal: 32,
  },

  illustrationWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  illBase: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  illCard: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 28,
    backgroundColor: `${colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },
  illPhotoFrame: {
    width: 160,
    height: 160,
    borderRadius: 24,
    backgroundColor: `${colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },
  illMainCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: `${colors.primary}18`,
    alignItems: "center",
    justifyContent: "center",
  },
  illBadge: {
    position: "absolute",
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  illStatsCard: {
    width: 176,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  illStatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  illStatBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: `${colors.primary}30`,
    flex: 1,
  },
  illStatNum: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
    width: 20,
    textAlign: "right",
  },
  illShield: {
    width: 150,
    height: 150,
    borderRadius: 40,
    backgroundColor: `${colors.primary}12`,
    alignItems: "center",
    justifyContent: "center",
  },

  textBlock: {
    paddingBottom: 32,
    alignItems: "center",
    gap: 12,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  slideDesc: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 23,
  },

  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 12,
  },
  dots: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  dot: {
    borderRadius: 5,
    height: 8,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: `${colors.primary}35`,
  },
  navCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  navCircleHidden: { opacity: 0 },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 100,
    justifyContent: "center",
  },
  nextText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  getStartedBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 140,
    alignItems: "center",
  },
  getStartedText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

// ─── Illustration components (defined after styles) ───────────────────────────

function IllustrateReport() {
  return (
    <View style={styles.illBase}>
      <View style={[styles.illCard, { transform: [{ rotate: "-6deg" }] }]}>
        <Ionicons name="map-outline" size={80} color={`${colors.primary}30`} />
      </View>
      <View style={styles.illMainCircle}>
        <Ionicons name="location" size={52} color={colors.primary} />
      </View>
      <View style={[styles.illBadge, { bottom: 20, right: 48 }]}>
        <Ionicons name="paw" size={22} color="#fff" />
      </View>
    </View>
  );
}

function IllustratePhotos() {
  return (
    <View style={styles.illBase}>
      <View style={styles.illPhotoFrame}>
        <Ionicons name="images-outline" size={72} color={`${colors.primary}40`} />
      </View>
      <View style={[styles.illBadge, { top: 16, left: 52, width: 52, height: 52, borderRadius: 14 }]}>
        <Ionicons name="camera" size={28} color="#fff" />
      </View>
      <View style={[styles.illBadge, { bottom: 16, right: 52, backgroundColor: "#fff", width: 40, height: 40 }]}>
        <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
      </View>
    </View>
  );
}

const STAT_ROWS = [
  { width: "90%", count: 12 },
  { width: "65%", count: 7 },
  { width: "45%", count: 4 },
] as const;

function IllustrateTrack() {
  return (
    <View style={styles.illBase}>
      <View style={styles.illStatsCard}>
        {STAT_ROWS.map((row) => (
          <View key={row.count} style={styles.illStatRow}>
            <Ionicons name="paw-outline" size={16} color={colors.primary} />
            <View style={[styles.illStatBar, { width: row.width }]} />
            <Text style={styles.illStatNum}>{row.count}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.illBadge, { top: 8, right: 64 }]}>
        <Ionicons name="bar-chart" size={22} color="#fff" />
      </View>
    </View>
  );
}

function IllustratePrivacy() {
  return (
    <View style={styles.illBase}>
      <View style={styles.illShield}>
        <Ionicons name="shield-checkmark" size={80} color={colors.primary} />
      </View>
      <View style={[styles.illBadge, { bottom: 20, left: 56 }]}>
        <Ionicons name="person-outline" size={20} color="#fff" />
      </View>
    </View>
  );
}

// ─── Slide data (defined after illustration components) ───────────────────────

interface Slide {
  id: string;
  title: string;
  description: string;
  Illustration: () => React.ReactNode;
}

const SLIDES: Slide[] = [
  {
    id: "report",
    title: "Report Sightings",
    description:
      "Spotted a monkey? Report the location, troop size, and whether babies are present — right from where you stand.",
    Illustration: IllustrateReport,
  },
  {
    id: "photos",
    title: "Add Photos",
    description:
      "Take a photo or choose one from your gallery. The app analyses it automatically and pre-fills the details for you.",
    Illustration: IllustratePhotos,
  },
  {
    id: "track",
    title: "Track & Contribute",
    description:
      "Your reports help YOUR_ORGANIZATION understand field conditions and respond effectively.",
    Illustration: IllustrateTrack,
  },
  {
    id: "privacy",
    title: "Your Data, Your Choice",
    description:
      "Reports are submitted anonymously. You can start contributing straight away — no account required.",
    Illustration: IllustratePrivacy,
  },
];

// ─── Dot indicators ───────────────────────────────────────────────────────────

function Dots({ active }: { total: number; active: number }) {
  return (
    <View style={styles.dots}>
      {SLIDES.map((s, i) => (
        <View
          key={s.id}
          style={[styles.dot, i === active ? styles.dotActive : styles.dotInactive]}
        />
      ))}
    </View>
  );
}

// ─── Single slide view ────────────────────────────────────────────────────────

function SlideView({ slide }: { slide: Slide }) {
  return (
    <View style={styles.slide}>
      <View style={styles.illustrationWrap}>
        <slide.Illustration />
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.slideTitle}>{slide.title}</Text>
        <Text style={styles.slideDesc}>{slide.description}</Text>
      </View>
    </View>
  );
}

// ─── Main exported component ──────────────────────────────────────────────────

interface OnboardingSliderProps {
  onComplete: () => void;
}

export function OnboardingSlider({ onComplete }: OnboardingSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const isLast = activeIndex === SLIDES.length - 1;

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const goNext = useCallback(() => {
    if (isLast) { onComplete(); return; }
    listRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
  }, [activeIndex, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (activeIndex === 0) return;
    listRef.current?.scrollToIndex({ index: activeIndex - 1, animated: true });
  }, [activeIndex]);

  return (
    <SafeAreaView style={styles.root}>
      {/* Skip — hidden on last slide */}
      <View style={styles.topBar}>
        {!isLast ? (
          <TouchableOpacity onPress={onComplete} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => <SlideView slide={item} />}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
        style={styles.list}
      />

      {/* Bottom navigation */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={goPrev}
          style={[styles.navCircle, activeIndex === 0 && styles.navCircleHidden]}
          disabled={activeIndex === 0}
        >
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </TouchableOpacity>

        <Dots total={SLIDES.length} active={activeIndex} />

        {isLast ? (
          <TouchableOpacity style={styles.getStartedBtn} onPress={onComplete}>
            <Text style={styles.getStartedText}>Get Started</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.nextBtn} onPress={goNext}>
            <Text style={styles.nextText}>Next</Text>
            <Ionicons name="chevron-forward" size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}
