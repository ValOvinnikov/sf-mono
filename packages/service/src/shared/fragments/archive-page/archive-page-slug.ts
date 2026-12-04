import { q } from '@shinefold/service/sanity/query/query';
import { LANGUAGE_IS_LOCALE_FILTER } from '@shinefold/service/shared/expressions/localization/language-is-locale';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';
import { z } from 'zod';

const slugParser = z.string().nullable();
const SLUG_PATH = 'slug.current';

export const tagArchivePageSlugFragment = q
  .parameters<TLocaleQueryParams>()
  .star.filterByType('page_tag')
  // groqd's typed filterBy rejects a reference's `_ref` path
  .filterRaw('tag._ref == ^._id')
  .filterBy(LANGUAGE_IS_LOCALE_FILTER)
  .slice(0)
  .field(SLUG_PATH)
  .validate(slugParser);

export const topicArchivePageSlugFragment = q
  .parameters<TLocaleQueryParams>()
  .star.filterByType('page_topic')
  // groqd's typed filterBy rejects a reference's `_ref` path
  .filterRaw('topic._ref == ^._id')
  .filterBy(LANGUAGE_IS_LOCALE_FILTER)
  .slice(0)
  .field(SLUG_PATH)
  .validate(slugParser);
