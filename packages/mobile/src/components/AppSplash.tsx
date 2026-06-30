import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

// Free stock photo – vervet (green) monkey on branch, Unsplash (free-to-use licence).
// Replace with a local asset (./assets/monkey.jpg) for production builds.
const MONKEY_PHOTO = {
  uri: "https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=800&q=80",
};

const { width: W } = Dimensions.get("window");
const BAR_WIDTH = W * 0.6;

export function AppSplash() {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        // brief pause at full before resetting
        Animated.delay(200),
        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: false,
        }),
      ]),
    ).start();
  }, [progress]);

  const barFillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, BAR_WIDTH],
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Monkey photo – upper portion */}
      <Image source={MONKEY_PHOTO} style={styles.photo} resizeMode="cover" />

      {/* Dark overlay blending photo into background */}
      <View style={styles.photoOverlay} />

      {/* Text + loading section */}
      <View style={styles.footer}>
        <Text style={styles.title}>{"Monkey\nSighting"}</Text>
        <Text style={styles.subtitle}>Help us protect YOUR_REGION' wildlife.</Text>

        {/* Loading bar */}
        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, { width: barFillWidth }]} />
        </View>
        <Text style={styles.loadingLabel}>Loading...</Text>

        <Text style={styles.ministry}>
          YOUR_ORGANIZATION
        </Text>
      </View>
    </View>
  );
}

const BG = "#0d2e19";

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },

  // Monkey photo covers the full screen
  photo: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  // Semi-transparent overlay so the monkey photo bleeds through
  photoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(13, 46, 25, 0.55)",
  },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    top: "44%",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingBottom: 52,
    paddingHorizontal: 32,
  },

  title: {
    fontSize: 44,
    fontWeight: "900",
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 50,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    marginTop: 4,
  },

  barTrack: {
    width: BAR_WIDTH,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.18)",
    overflow: "hidden",
    marginTop: 24,
  },
  barFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.85)",
  },
  loadingLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 0.5,
    marginTop: 6,
  },

  ministry: {
    position: "absolute",
    bottom: 20,
    fontSize: 10,
    color: "rgba(255,255,255,0.3)",
    textAlign: "center",
    letterSpacing: 0.3,
  },
});
