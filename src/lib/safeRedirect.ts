/**
 * Validates that a redirect target is a safe internal relative path.
 * Prevents open-redirect vulnerabilities (e.g. //evil.com or https://evil.com).
 */
export function getSafeRedirectPath(target: string | null | undefined): string {
  if (!target) return "/";
  const trimmed = target.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  return trimmed;
}
