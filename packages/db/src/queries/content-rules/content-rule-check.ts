import type {
  TContentLookupRule,
  TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model/format';
import type { TContentDocument } from '@shinefold/config/types';

export type TContentRuleProblem = {
  path: TContentPath;
  code: TContentLookupRule;
  params: Readonly<Record<string, string>>;
};

export type TContentRuleCheck = (
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
) => Promise<TContentRuleProblem[]>;
