import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_PATH_EXPRESSION,
  pagePathParser,
} from '@shinefold/service/shared/expressions/landing-page/landing-page-path';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';
import { z } from 'zod';

export const draftPagePathQuery = q
  .parameters<TLocaleQueryParams & { id: string }>()
  .star.filterByType(
    'page_home',
    'page_landing',
    'page_post',
    'page_postIndex',
    'page_topic',
    'page_topicIndex',
    'page_tag',
    'page_tagIndex',
    'page_privacyIndex',
    'page_privacyDocument',
    'page_legalIndex',
    'page_legalDocument',
    'page_cookieStatement',
  )
  .filterBy('_id == $id')
  .slice(0)
  .project((sub) => ({
    _type: true,
    path: sub.raw(PAGE_PATH_EXPRESSION, pagePathParser),
    language: sub.raw(
      'coalesce(language, $defaultLocale)',
      z.enum(LOCALE_ISO_CODES),
    ),
  }))
  .nullable(true);
