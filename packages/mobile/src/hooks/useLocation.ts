import { useCallback, useState } from "react";

export interface LocationResult {
  latitude: number;
  longitude: number;
  address: string;
}

export function useLocation() {
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLocation = useCallback(async (): Promise<LocationResult | null> => {
    setLoading(true);
    setError(null);
    try {
      // Dynamic import so the native module is only loaded on first call,
      // not at parse time — avoids crashes if ExpoLocation isn't available
      // in the current Expo Go build.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Location = require("expo-location") as typeof import("expo-location");
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        return null;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const address =
        [geo?.street, geo?.city, geo?.region].filter(Boolean).join(", ") ||
        `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
      const result: LocationResult = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        address,
      };
      setLocation(result);
      return result;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to get location";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { location, loading, error, getLocation };
}
