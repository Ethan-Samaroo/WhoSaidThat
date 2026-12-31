/** Same rule as the profiles_username_format constraint. Keep them in sync. */
const USERNAME_FORMAT = /^[A-Za-z0-9_]{3,20}$/;

/** Usernames are optional, so an empty one is valid. Returns what's wrong, or undefined. */
export function validateUsername(username: string): string | undefined {
  if (username && !USERNAME_FORMAT.test(username)) {
    return "Use 3 to 20 letters, numbers, or underscores.";
  }
}
