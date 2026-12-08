const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000;

export function getManilaNow(now = new Date()) {
  return new Date(now.getTime() + MANILA_OFFSET_MS);
}

export function getManilaYear(now = new Date()) {
  return getManilaNow(now).getUTCFullYear();
}

export function getManilaDateString(now = new Date()) {
  return getManilaNow(now).toISOString().slice(0, 10);
}

export function getManilaStartOfDayIso(now = new Date()) {
  const manila = getManilaNow(now);
  const start = new Date(Date.UTC(
    manila.getUTCFullYear(),
    manila.getUTCMonth(),
    manila.getUTCDate(),
  ) - MANILA_OFFSET_MS);
  return start.toISOString();
}
