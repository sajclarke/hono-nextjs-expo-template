import { Redirect } from "expo-router";

// The submit-sighting flow is now handled by AddReportSheet (a bottom-drawer
// modal opened from the tab layout). This route exists only to satisfy Expo
// Router's file-based routing requirement for the "add" tab slot.
export default function AddScreen() {
  return <Redirect href="/(tabs)/" />;
}
