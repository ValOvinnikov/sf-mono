import speakingurl from 'speakingurl';

export const SLUG_MAX_LENGTH = 96;

/** Matches the Sanity Studio's default slugify, so any surface derives the slug the Studio would. */
export function toSlug(text: string): string {
  return text
    ? speakingurl(text, { truncate: SLUG_MAX_LENGTH, symbols: true })
    : '';
}
