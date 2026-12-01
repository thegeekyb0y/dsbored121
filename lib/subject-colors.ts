/**
 * One palette for subject colouring, shared by the subject picker and the
 * calendar. Hash-based so a subject always keeps the same colour without
 * storing one.
 */
export const NO_SUBJECT_LABEL = "Focus";
export const NO_SUBJECT_COLOR = "#5a7491";
export const NO_SUBJECT_TINT = "#e6edf5";

export const SUBJECT_COLORS = [
  "var(--azure)",
  "var(--amber)",
  "var(--mint)",
  "var(--cyan)",
  "var(--teal)",
  "var(--sky)",
] as const;

export function subjectColor(subject: string) {
  if (!subject || subject.trim().toLowerCase() === NO_SUBJECT_LABEL.toLowerCase()) {
    return NO_SUBJECT_COLOR;
  }

  let hash = 0;
  for (let index = 0; index < subject.length; index += 1) {
    hash = (hash * 31 + subject.charCodeAt(index)) % 997;
  }
  return SUBJECT_COLORS[hash % SUBJECT_COLORS.length];
}
