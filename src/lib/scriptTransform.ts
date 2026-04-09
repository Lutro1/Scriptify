/**
 * Converts a script to its first-letter form.
 * - Each word is reduced to its first letter (uppercased)
 * - Bracket placeholders like [Name] are preserved in full
 * - Punctuation and whitespace structure is preserved
 */
export function toFirstLetters(text: string): string {
  if (!text.trim()) return "";

  // Process token by token, preserving whitespace
  return text.replace(/(\[[^\]]*\])|([^\s\[\]]+)/g, (match, bracket, word) => {
    if (bracket) {
      // Preserve [Placeholder] tags exactly
      return bracket;
    }
    if (word) {
      // Find the first alphabetic character and return it uppercased,
      // preserving any leading/trailing punctuation
      const leadingPunct = word.match(/^([^a-zA-Z]*)/)?.[1] ?? "";
      const trailingPunct = word.match(/([^a-zA-Z]*)$/)?.[1] ?? "";
      const core = word.slice(leadingPunct.length, word.length - trailingPunct.length);
      if (!core) return word; // punctuation-only token
      return leadingPunct + core[0].toUpperCase() + trailingPunct;
    }
    return match;
  });
}
