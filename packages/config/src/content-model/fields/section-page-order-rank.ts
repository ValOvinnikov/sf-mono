const RANK_DIGITS = 6;
const RANK_STEP = 36 ** 3;

// LexoRank-shaped, so the Studio's orderable list can still rank a page between two of these.
export function sectionPageOrderRank(position: number): string {
  const value = ((position + 1) * RANK_STEP)
    .toString(36)
    .padStart(RANK_DIGITS, '0');

  return `0|${value}:`;
}
