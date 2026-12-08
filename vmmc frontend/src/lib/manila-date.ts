const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000;

export function getManilaYear(now = new Date()) {
  return new Date(now.getTime() + MANILA_OFFSET_MS).getUTCFullYear();
}
