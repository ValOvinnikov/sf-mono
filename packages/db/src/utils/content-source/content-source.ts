import { CONTENT_SOURCE, type TContentSource } from '@shinefold/db/constants';

export function isPostgresContentSource(
  contentSource: TContentSource,
): boolean {
  return contentSource === CONTENT_SOURCE.POSTGRES;
}
