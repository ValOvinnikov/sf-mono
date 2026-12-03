import { CONTENT_RULE, RULE_LEVEL } from '@shinefold/config/constants';
import type { TContentProblem } from '@shinefold/config/content-model';

export const mockContentProblem = (
  path: TContentProblem['path'],
  level: TContentProblem['level'] = RULE_LEVEL.ERROR,
): TContentProblem => ({
  path,
  level,
  code: CONTENT_RULE.REQUIRED,
  params: {},
});
