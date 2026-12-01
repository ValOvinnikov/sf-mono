import { DOCUMENT_KIND, TRANSLATED_PAGES } from '@shinefold/config/constants';

export const TRANSLATED_DOCUMENT_TYPES: string[] = TRANSLATED_PAGES.map(
  ({ type }) => type,
);

export const ONE_PER_LANGUAGE_DOCUMENT_TYPES: string[] =
  TRANSLATED_PAGES.filter(
    ({ kind }) => kind === DOCUMENT_KIND.ONE_PER_LANGUAGE,
  ).map(({ type }) => type);
