import { toSlug } from '@shinefold/utils/slug';

const TRAILING_SEPARATOR = /[\s-]$/;

/** Keeps a trailing hyphen while typing, so the next word can follow it; the stored slug never carries one. */
export const tidyTypedAddress = (text: string): string => {
  const slug = toSlug(text);

  return slug && TRAILING_SEPARATOR.test(text) ? `${slug}-` : slug;
};
