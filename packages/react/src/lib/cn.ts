/**
 * Joins conditional class names cleanly without external dependencies.
 */
export function cn(...inputs: readonly (string | false | null | undefined)[]): string {
  const parts: string[] = [];
  for (const item of inputs) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed.length > 0) parts.push(trimmed);
    }
  }
  return parts.join(' ');
}
