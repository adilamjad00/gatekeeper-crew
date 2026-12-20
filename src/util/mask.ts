export const MASK = "***";

// Known token shapes (GitHub, SonarQube, OpenAI/Anthropic/OpenRouter style keys).
// Minimum lengths keep ordinary words like "sk-learn" from being masked.
const TOKEN_PATTERNS: readonly RegExp[] = [
  /github_pat_\w{20,}/g,
  /gh[pousr]_[A-Za-z0-9]{20,}/g,
  /sq[pua]_[A-Za-z0-9]{20,}/g,
  /sk-[\w-]{16,}/g,
];

// Very short configured values would mask unrelated text, so they are ignored.
const MIN_SECRET_LENGTH = 6;

/**
 * Replace configured secret values and known token patterns with `***`.
 * Used on every log line, error message and report before it leaves the process.
 */
export function maskSecrets(text: string, secrets: readonly string[] = []): string {
  const values = secrets
    .filter((s) => s.length >= MIN_SECRET_LENGTH)
    // Longest first, so a secret that contains another is masked whole.
    .toSorted((a, b) => b.length - a.length);

  let out = text;
  for (const value of values) {
    out = out.split(value).join(MASK);
  }
  for (const pattern of TOKEN_PATTERNS) {
    out = out.replace(pattern, MASK);
  }
  return out;
}
