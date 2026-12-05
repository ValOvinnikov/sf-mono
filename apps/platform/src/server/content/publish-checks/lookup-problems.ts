import 'server-only';

import {
  CONTENT_LOOKUP_RULE,
  LANDING_PAGE_MAX_DEPTH,
  type TContentLookupRule,
} from '@shinefold/config/constants';
import {
  listContentLookupRules,
  type TContentRuleParams,
  type TContentModelContext,
  type TContentProblem,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

const MESSAGE_PARAMS: Partial<Record<TContentLookupRule, TContentRuleParams>> =
  { [CONTENT_LOOKUP_RULE.LANDING_PARENT]: { max: LANDING_PAGE_MAX_DEPTH } };

export const lookupProblems = async (
  tenantId: string,
  { defaultLanguage, liveLanguages }: TContentModelContext,
  document: TContentDocument,
): Promise<TContentProblem[]> => {
  const problems = await Promise.all(
    listContentLookupRules(document._type).map(async ({ lookup, level }) => {
      const found = await queries.contentRules.contentRuleCheckByCode[lookup](
        tenantId,
        document,
        defaultLanguage,
        liveLanguages,
      );

      return found.map(({ path, code, params }) => ({
        path,
        code,
        level,
        params: { ...MESSAGE_PARAMS[code], ...params },
      }));
    }),
  );

  return problems.flat();
};
