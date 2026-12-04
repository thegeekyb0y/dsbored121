/**
 * One store for the dashboard customisation panel. Everything is validated on
 * read, so a stale or hand-edited value can never break the UI.
 */
export type AccentChoice = "azure" | "cyan" | "teal" | "mint" | "sky" | "amber";
export type DensityChoice = "comfortable" | "compact";
export type DigitChoice = "mono" | "sans";
export type MotionChoice = "system" | "reduced";
export type StreakThreshold = 1 | 2 | 3 | 4;

export interface Settings {
  accent: AccentChoice;
  /** Daily study goal in hours, 1-12. */
  goalHours: number;
  density: DensityChoice;
  digits: DigitChoice;
  motion: MotionChoice;
  /** Hours a day must reach to count toward the streak card. */
  streakThreshold: StreakThreshold;
}

export const SETTINGS_KEY = "kraked.settings.v1";

export const DEFAULT_SETTINGS: Settings = {
  accent: "azure",
  goalHours: 6,
  density: "comfortable",
  digits: "mono",
  motion: "system",
  streakThreshold: 1,
};

export const ACCENT_OPTIONS: {
  value: AccentChoice;
  label: string;
  color: string;
}[] = [
  { value: "azure", label: "Azure", color: "var(--azure)" },
  { value: "cyan", label: "Cyan", color: "var(--cyan)" },
  { value: "teal", label: "Teal", color: "var(--teal)" },
  { value: "mint", label: "Mint", color: "var(--mint)" },
  { value: "sky", label: "Sky", color: "var(--sky)" },
  { value: "amber", label: "Amber", color: "var(--amber)" },
];

const ACCENTS = ACCENT_OPTIONS.map((option) => option.value);
const DENSITIES: DensityChoice[] = ["comfortable", "compact"];
const DIGITS: DigitChoice[] = ["mono", "sans"];
const MOTIONS: MotionChoice[] = ["system", "reduced"];
const THRESHOLDS: StreakThreshold[] = [1, 2, 3, 4];

function pick<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function pickGoal(value: unknown) {
  const hours = Number(value);
  if (!Number.isFinite(hours)) return DEFAULT_SETTINGS.goalHours;
  return Math.min(12, Math.max(1, Math.round(hours)));
}

export function parseSettings(raw: string | null): Settings {
  if (!raw) return { ...DEFAULT_SETTINGS };

  try {
    const data = JSON.parse(raw) as Partial<Settings>;
    if (!data || typeof data !== "object") return { ...DEFAULT_SETTINGS };

    return {
      accent: pick(data.accent, ACCENTS, DEFAULT_SETTINGS.accent),
      goalHours: pickGoal(data.goalHours),
      density: pick(data.density, DENSITIES, DEFAULT_SETTINGS.density),
      digits: pick(data.digits, DIGITS, DEFAULT_SETTINGS.digits),
      motion: pick(data.motion, MOTIONS, DEFAULT_SETTINGS.motion),
      streakThreshold: THRESHOLDS.includes(
        Number(data.streakThreshold) as StreakThreshold
      )
        ? (Number(data.streakThreshold) as StreakThreshold)
        : DEFAULT_SETTINGS.streakThreshold,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function loadSettings(): Settings {
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_KEY));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Private mode or a full quota: the session still works, it just forgets.
  }
}

export function clearSettings() {
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignore, same as above.
  }
}
