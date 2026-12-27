const DISABLED_PREFIX = "__OFF__:";
const TEMP_DISABLED_REGEX = /^__OFF__:(\d+):(.*)$/;

export type OptionDeactivateDuration = "30m" | "today" | "indefinite";

export function getOptionDisabledUntil(raw: string): Date | null {
  if (typeof raw !== "string") return null;
  const match = raw.match(TEMP_DISABLED_REGEX);
  if (!match) return null;
  const ms = Number(match[1]);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms);
}

export function isOptionDisabled(raw: string): boolean {
  if (typeof raw !== "string" || !raw.startsWith(DISABLED_PREFIX)) {
    return false;
  }

  const until = getOptionDisabledUntil(raw);
  if (until) {
    return until.getTime() > Date.now();
  }

  return true;
}

export function getOptionLabel(raw: string): string {
  if (typeof raw !== "string") return "";
  const match = raw.match(TEMP_DISABLED_REGEX);
  if (match) return match[2];
  return raw.startsWith(DISABLED_PREFIX)
    ? raw.slice(DISABLED_PREFIX.length)
    : raw;
}

export function disableOption(
  raw: string,
  duration: OptionDeactivateDuration
): string {
  const label = getOptionLabel(raw);

  if (duration === "30m") {
    const until = Date.now() + 30 * 60 * 1000;
    return `${DISABLED_PREFIX}${until}:${label}`;
  }

  if (duration === "today") {
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    return `${DISABLED_PREFIX}${endOfDay.getTime()}:${label}`;
  }

  return `${DISABLED_PREFIX}${label}`;
}

export function enableOption(raw: string): string {
  return getOptionLabel(raw);
}

export function formatOptionInactiveLabel(raw: string): string | null {
  const until = getOptionDisabledUntil(raw);
  if (!until || until.getTime() <= Date.now()) return null;

  const isToday = until.toDateString() === new Date().toDateString();
  const timeStr = until.toLocaleTimeString("es-PY", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return isToday ? `Vuelve ${timeStr}` : `Vuelve ${until.toLocaleDateString("es-PY")}`;
}
