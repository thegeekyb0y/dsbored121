/**
 * One palette for subject colouring, shared by the subject picker and the
 * calendar. Hash-based so a subject always keeps the same colour without
 * storing one.
 */
export const SUBJECT_COLORS = [
  "var(--azure)",
  "var(--amber)",
  "var(--mint)",
  "var(--cyan)",
  "var(--teal)",
  "var(--sky)",
] as const;

export function subjectColor(subject: string) {
  let hash = 0;
  for (let index = 0; index < subject.length; index += 1) {
    hash = (hash * 31 + subject.charCodeAt(index)) % 997;
  }
  return SUBJECT_COLORS[hash % SUBJECT_COLORS.length];
}
