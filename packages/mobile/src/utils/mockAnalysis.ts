export interface AnalysisStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "failed";
  result?: string;
}

export interface AnalysisResult {
  safeContent: boolean;
  monkeyDetected: boolean;
  monkeyCount: number | null;
  confidence: number;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  } | null;
}

export function makeInitialSteps(): AnalysisStep[] {
  return [
    { id: "safety", label: "Checking content safety", status: "pending" },
    { id: "detection", label: "Detecting monkeys", status: "pending" },
    { id: "count", label: "Counting individuals", status: "pending" },
    { id: "location", label: "Getting your location", status: "pending" },
  ];
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Simulates local photo analysis without any external API calls.
 * Runs each step sequentially, calling onStepsUpdate so the UI can animate.
 * Location is attempted from the device GPS (expo-location via lazy require).
 */
export async function analyzePhoto(
  _uri: string,
  onStepsUpdate: (steps: AnalysisStep[]) => void,
): Promise<AnalysisResult> {
  const steps = makeInitialSteps();

  const update = (idx: number, patch: Partial<AnalysisStep>) => {
    steps[idx] = { ...steps[idx], ...patch };
    onStepsUpdate([...steps]);
  };

  // Step 1 — content safety (always passes in mock)
  update(0, { status: "running" });
  await sleep(550);
  update(0, { status: "done", result: "Content is safe" });

  // Step 2 — monkey detection (85% positive rate for demo realism)
  update(1, { status: "running" });
  await sleep(750);
  const monkeyDetected = Math.random() > 0.15;
  const confidence = monkeyDetected ? 0.70 + Math.random() * 0.25 : Math.random() * 0.35;
  update(1, {
    status: "done",
    result: monkeyDetected
      ? `Monkey detected (${Math.round(confidence * 100)}% confidence)`
      : "No monkey detected",
  });

  // Step 3 — individual count
  update(2, { status: "running" });
  await sleep(450);
  const monkeyCount = monkeyDetected ? Math.floor(Math.random() * 5) + 1 : null;
  update(2, {
    status: "done",
    result: monkeyCount != null
      ? `${monkeyCount} ${monkeyCount === 1 ? "monkey" : "monkeys"}`
      : "N/A",
  });

  // Step 4 — device GPS location
  update(3, { status: "running" });
  let location: AnalysisResult["location"] = null;
  try {
    // Lazy require avoids crashing when module is not preloaded
    const Location = require("expo-location") as typeof import("expo-location");
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const parts = [geo?.street, geo?.city, geo?.region].filter(Boolean);
      const address =
        parts.length > 0
          ? parts.join(", ")
          : `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
      location = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        address,
      };
    }
  } catch {
    // Silently swallow; user will enter location manually
  }
  update(3, {
    status: location ? "done" : "failed",
    result: location ? location.address : "Location unavailable — enter manually",
  });

  return {
    safeContent: true,
    monkeyDetected,
    monkeyCount,
    confidence,
    location,
  };
}
