/**
 * When someone pastes a shop link into a search box instead of words, returns it as a full
 * https:// address so it can open "Add a product" with the link filled in. Otherwise null.
 */
export function pastedLink(text: string): string | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  const looksLikeLink =
    /^https?:\/\//i.test(t) || /^www\./i.test(t) || /^[a-z0-9-]+(\.[a-z0-9-]+)+\/\S+/i.test(t);
  if (!looksLikeLink) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
