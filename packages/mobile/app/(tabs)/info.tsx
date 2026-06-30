import { Alert, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { useNetInfo } from "@react-native-community/netinfo";
import { colors, shared } from "@/src/styles";
import { useAuthContext } from "@/src/providers/AuthProvider";

// TODO: Replace with your domain's external resource URL
const EXTERNAL_RESOURCE_URL = "https://YOUR_EXTERNAL_URL";

export default function InfoScreen() {
  const { session } = useAuthContext();
  const netInfo = useNetInfo();
  const appVersion = Constants.expoConfig?.version ?? "2.0.0";

  async function openExternalResource() {
    if (!netInfo.isConnected) {
      Alert.alert(
        "No Internet Connection",
        "Please connect to the internet to open this link.",
      );
      return;
    }
    await Linking.openURL(EXTERNAL_RESOURCE_URL);
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="paw" size={40} color="#fff" />
        </View>
        {/* TODO: Replace YOUR_APP_NAME with your app's display name */}
        <Text style={styles.heroTitle}>YOUR_APP_NAME</Text>
        {/* TODO: Replace YOUR_ORGANIZATION with your organisation's name */}
        <Text style={styles.heroSub}>
          YOUR_ORGANIZATION
        </Text>
      </View>

      <View style={shared.card}>
        <Text style={shared.sectionTitle}>About This App</Text>
        {/* TODO: Replace with your organisation's description */}
        <Text style={styles.resourceText}>
          This mobile application is provided by YOUR_ORGANIZATION at no cost
          and is intended for use as is.
        </Text>
      </View>

      <View style={shared.card}>
        <Text style={shared.sectionTitle}>Privacy Policy</Text>
        <Text style={styles.resourceText}>
          This page is used to inform users regarding our policies with the
          collection, use, and disclosure of Personal Information if anyone
          decided to use this mobile application.
        </Text>
        <Text style={styles.resourceText}>
          If you choose to use this mobile application, then you agree to the
          collection and use of information in relation to this policy. No
          personal information is collected during the use of this mobile
          application. We will not use or share any of your information with any
          individual or organization except as described in this Privacy Policy.
        </Text>
        <Text style={styles.resourceText}>
          The terms used in this Privacy Policy have the same meanings as in our
          Terms and Conditions, which is accessible at the website of
          YOUR_ORGANIZATION unless otherwise defined in this Privacy Policy.
        </Text>
      </View>

      <View style={shared.card}>
        <Text style={shared.sectionTitle}>Information Collection and Use</Text>
        <Text style={styles.resourceText}>
          We do not collect any personal information during the use of this
          mobile application.
        </Text>
        <Text style={styles.resourceText}>
          This mobile application complies with publishing requirements for the
          Google Play app store which involves the use of third party services
          that may collect non-personal information used to identify your mobile
          device.
        </Text>
      </View>

      <View style={shared.card}>
        <Text style={shared.sectionTitle}>External Resources</Text>
        <Text style={styles.resourceText}>
          Domain-specific external resource link for your application.
        </Text>
        <TouchableOpacity
          style={styles.link}
          onPress={() => { void openExternalResource(); }}
        >
          <View style={styles.linkContent}>
            <Ionicons name="leaf" size={16} color="#2563eb" />
            <Text style={styles.linkText}>YOUR_EXTERNAL_URL</Text>
          </View>
        </TouchableOpacity>
      </View>

      {session && (
        <View style={shared.card}>
          <Text style={shared.sectionTitle}>Account</Text>
          {session.user.isAnonymous ? (
            <Text style={styles.accountText}>
              You are reporting anonymously. Sign up to track your own reports.
            </Text>
          ) : (
            <Text style={styles.accountText}>
              Signed in as{" "}
              {session.user.name ?? session.user.email ?? "user"}
            </Text>
          )}
        </View>
      )}

      <Text style={styles.version}>
        v{appVersion} · YOUR_ORGANIZATION
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  hero: { alignItems: "center", paddingVertical: 24 },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.primary,
    marginTop: 8,
  },
  heroSub: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
  tipText: { fontSize: 14, color: colors.text, lineHeight: 22, marginBottom: 4 },
  resourceText: { fontSize: 14, color: colors.textSecondary, lineHeight: 20, marginBottom: 10 },
  link: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  linkContent: { flexDirection: "row", alignItems: "center", gap: 8 },
  linkText: { fontSize: 15, color: "#2563eb", fontWeight: "600" },
  accountText: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  version: {
    textAlign: "center",
    fontSize: 12,
    color: "#bbb",
    marginTop: 24,
  },
});
