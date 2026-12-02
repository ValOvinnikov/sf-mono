import type {
  TContentLookupRule,
  TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentPath,
  TContentRuleParams,
} from '@shinefold/config/content-model/format';
import type { TContentDocument } from '@shinefold/config/types';

export type TContentRuleProblem = {
  path: TContentPath;
  code: TContentLookupRule;
  params: TContentRuleParams;
};

export type TContentRuleCheck = (
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
  liveLanguages: readonly TLocaleIsoCode[],
) => Promise<TContentRuleProblem[]>;

export function reportWhen(
  isProblem: boolean,
  problem: TContentRuleProblem,
): TContentRuleProblem[] {
  return isProblem ? [problem] : [];
}
