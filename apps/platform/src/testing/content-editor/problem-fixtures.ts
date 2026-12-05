import {
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import type {
  TContentProblem,
  TRuleProblem,
} from '@shinefold/config/content-model';

export const mockContentProblem = (
  path: TContentProblem['path'],
  level: TContentProblem['level'] = RULE_LEVEL.ERROR,
): TRuleProblem => ({
  path,
  level,
  code: CONTENT_RULE.REQUIRED,
  params: {},
});

export const mockLookupProblem = (
  path: TContentProblem['path'],
  level: TContentProblem['level'] = RULE_LEVEL.ERROR,
): TContentProblem => ({
  path,
  level,
  code: CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
  params: {},
});
