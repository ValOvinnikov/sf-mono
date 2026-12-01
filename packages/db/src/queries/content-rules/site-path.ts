export function isAtOrBeneathPath(path: string, base: string): boolean {
  return path === base || path.startsWith(`${base}/`);
}
