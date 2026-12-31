const DISPLAY_NAME_MAX_LENGTH = 30;

/** Same characters as the profiles_display_name_not_blank constraint. Keep them in sync. */
const VISIBLE_CHARACTER =
  /[^\s\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3000\u3164\uFEFF\uFFA0]/;

export function normalizeDisplayName(displayName: string): string {
  return displayName.replace(/\s+/g, " ").trim();
}

/** Expects a normalized name. Returns what's wrong with it, or undefined when it's valid. */
export function validateDisplayName(displayName: string): string | undefined {
  if (!VISIBLE_CHARACTER.test(displayName)) {
    return "Enter a display name.";
  }
  // Spreading counts characters the way Postgres does, so an emoji isn't counted twice.
  if ([...displayName].length > DISPLAY_NAME_MAX_LENGTH) {
    return `Use ${DISPLAY_NAME_MAX_LENGTH} characters or fewer.`;
  }
}
