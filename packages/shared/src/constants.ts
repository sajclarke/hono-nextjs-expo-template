export const API_VERSION = "v1" as const;

export const REPORT_STATUSES = ["new", "acknowledged", "assigned", "resolved"] as const;

export const USER_ROLES = ["user", "admin"] as const;

// TODO: Rename SECONDARY_ATTRIBUTE_OPTIONS and its values to match your domain
// e.g. PRIORITY_OPTIONS = ["high", "low"] or CASUALTY_OPTIONS = ["Yes", "No"]
export const SECONDARY_ATTRIBUTE_OPTIONS = ["Yes", "No"] as const;
