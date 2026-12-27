const DISABLED_PREFIX = "__OFF__:";

export function isOptionDisabled(raw: string): boolean {
  return typeof raw === "string" && raw.startsWith(DISABLED_PREFIX);
}

export function getOptionLabel(raw: string): string {
  if (typeof raw !== "string") return "";
  return isOptionDisabled(raw) ? raw.slice(DISABLED_PREFIX.length) : raw;
}

export function toggleOptionDisabled(raw: string): string {
  return isOptionDisabled(raw)
    ? getOptionLabel(raw)
    : `${DISABLED_PREFIX}${raw}`;
}

export function getDisabledLabelsSet(options: string[] = []): Set<string> {
  const set = new Set<string>();
  for (const opt of options) {
    if (isOptionDisabled(opt)) {
      set.add(getOptionLabel(opt).trim().toLowerCase());
    }
  }
  return set;
}
