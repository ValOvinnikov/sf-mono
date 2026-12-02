import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { z } from 'zod';

import type { TSampleDocument } from './sample-document';

export type TKeptSample = { id: string; type: string; title?: string };

const titleSchema = z.union([
  z.string(),
  z.array(z.object({ language: z.string(), value: z.string() })),
]);

function readTitle(
  title: unknown,
  locale: TLocaleIsoCode,
): TMaybeUndefined<string> {
  const parsed = titleSchema.safeParse(title);
  if (!parsed.success) return undefined;
  const { data } = parsed;

  return isString(data)
    ? data
    : data.find(({ language }) => language === locale)?.value;
}

export function listKeptSamples<TRevision>(
  starterDocuments: TSampleDocument<TRevision>[],
  keptIds: Set<string>,
  locale: TLocaleIsoCode,
): TKeptSample[] {
  return starterDocuments
    .filter(({ id }) => keptIds.has(id))
    .sort((a, b) => a.id.localeCompare(b.id))
    .flatMap(({ id, copies: [copy] }) => {
      if (!copy) return [];
      const { _type, title, name } = copy;
      const resolvedTitle = readTitle(title ?? name, locale);

      return [
        { id, type: _type, ...(resolvedTitle && { title: resolvedTitle }) },
      ];
    });
}
