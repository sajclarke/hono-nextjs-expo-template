import { StyleSheet } from "react-native";

export const colors = {
  primary: "#1e6b3d",
  primaryDark: "#155230",
  background: "#f5f7f6",
  surface: "#ffffff",
  text: "#1a1a1a",
  textSecondary: "#666666",
  border: "#e0e4e2",
  danger: "#c0392b",
  warning: "#e67e22",
  success: "#27ae60",
};

export const STATUS_COLORS: Record<string, string> = {
  new: "#3498db",
  acknowledged: "#e67e22",
  assigned: "#9b59b6",
  resolved: "#27ae60",
};

export const shared = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center" as const,
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  buttonOutline: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center" as const,
    marginTop: 8,
  },
  buttonOutlineText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "600" as const,
  },
  label: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: colors.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700" as const,
    color: colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
});
