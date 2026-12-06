import type {
  TMaybeNull,
  TMaybeUndefined,
  TPartialByLocale,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { KEPT_UPDATED_AT } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq } from 'drizzle-orm';
import { entries, isEmpty } from 'remeda';

type TAltTextSave = {
  altText: TMaybeNull<TPartialByLocale<string>>;
  suggestedLocales?: TPartialByLocale<true>;
};

function toKeptMarks(
  { altText, suggestedLocales = {} }: TAltTextSave,
  stored: TMaybeUndefined<{
    altText: TMaybeNull<TPartialByLocale<string>>;
    altSuggestedLocales: TMaybeNull<TPartialByLocale<true>>;
  }>,
): TMaybeNull<TPartialByLocale<true>> {
  const marks: TPartialByLocale<true> = {};
  for (const [locale, text] of entries(altText ?? {})) {
    const isUnchanged = stored?.altText?.[locale] === text;
    if (
      suggestedLocales[locale] ||
      (isUnchanged && stored?.altSuggestedLocales?.[locale])
    ) {
      marks[locale] = true;
    }
  }

  return isEmpty(marks) ? null : marks;
}

export async function updateContentAssetAltText(
  tenantId: string,
  id: string,
  altText: TAltTextSave['altText'],
  suggestedLocales?: TAltTextSave['suggestedLocales'],
): Promise<boolean> {
  const db = getDb();
  const where = and(liveContentAssets(tenantId), eq(contentAssets.id, id));
  const [stored] = await db
    .select({
      altText: contentAssets.altText,
      altSuggestedLocales: contentAssets.altSuggestedLocales,
    })
    .from(contentAssets)
    .where(where);
  if (!stored) return false;

  const updated = await db
    .update(contentAssets)
    .set({
      altText,
      altSuggestedLocales: toKeptMarks({ altText, suggestedLocales }, stored),
      ...KEPT_UPDATED_AT,
    })
    .where(where)
    .returning({ id: contentAssets.id });

  return hasArrayGotItems(updated);
}
