/**
 * Profiles live at the top level (site.com/username), like GitHub.
 * These names would collide with app routes, so nobody can take them.
 */
export const RESERVED_USERNAMES = new Set([
  "about", "admin", "api", "app", "auth", "callback", "categories", "covers", "lists",
  "dashboard", "edit", "explore", "help", "login", "logout", "media", "new",
  "privacy", "profile", "settings", "signin", "signup", "terms", "u", "user", "users",
]);

export const USERNAME_RULES = "3–24 characters: lowercase letters, numbers or _";

/** Returns an error message, or null if the username is fine. */
export function validateUsername(username: string): string | null {
  if (!/^[a-z0-9_]{3,24}$/.test(username)) return `Username must be ${USERNAME_RULES}.`;
  if (RESERVED_USERNAMES.has(username) || username.startsWith("_")) return "That username isn’t available.";
  return null;
}
