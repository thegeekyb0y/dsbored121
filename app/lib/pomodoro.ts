export const POMODORO_PRESETS = [
  { minutes: 25, label: "Classic" },
  { minutes: 50, label: "Deep" },
  { minutes: 90, label: "Sprint" },
] as const;

export const DEFAULT_POMODORO_MINUTES = 25;

const STORAGE_KEY = "kraked.pomodoro.v1";

export function normalizePomodoroMinutes(value: unknown): number {
  const minutes = Number(value);
  return POMODORO_PRESETS.some((preset) => preset.minutes === minutes)
    ? minutes
    : DEFAULT_POMODORO_MINUTES;
}

export function loadPomodoroMinutes(): number {
  try {
    return normalizePomodoroMinutes(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")
    );
  } catch {
    return DEFAULT_POMODORO_MINUTES;
  }
}

export function savePomodoroMinutes(minutes: number) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(normalizePomodoroMinutes(minutes))
    );
  } catch {
    // Private mode or a full quota: the mode works, it just forgets the length.
  }
}
