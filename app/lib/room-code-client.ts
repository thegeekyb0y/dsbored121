/**
 * Client-side room code helpers. Kept separate from app/lib/room-code.ts
 * because that module imports node:crypto for generation.
 *
 * CODE_LENGTH/MIN_CODE mirror ROOM_CODE_LENGTH and the 6-character legacy
 * floor in the server rules.
 */
export const CODE_LENGTH = 8;
export const MIN_CODE = 6;

export function extractCode(text: string): string {
  const groups = text.toUpperCase().match(/[A-Z0-9]{6,10}/g);
  if (!groups || groups.length === 0) return "";
  return groups[groups.length - 1].slice(0, CODE_LENGTH);
}
