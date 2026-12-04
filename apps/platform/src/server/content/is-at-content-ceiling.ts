import 'server-only';

import { CONTENT_CEILING } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { isTranslatedPageType } from './load-page-translations';

export const isAtContentCeiling = async (
  tenantId: string,
  type: string,
): Promise<boolean> =>
  isTranslatedPageType(type) &&
  (await queries.contentDocuments.countPagesAndPosts(tenantId)) >=
    CONTENT_CEILING;
