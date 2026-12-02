import { CONTENT_RULE, RULE_LEVEL } from '@shinefold/config/constants';
import type { TContentProblem } from '@shinefold/config/content-model';

import { findContentFieldProblem } from './content-field-problem';

const GROUP_PATH = ['headingBlock'];
const NESTED_PATH = [...GROUP_PATH, 'supportingText'];

const mockProblem = (
  path: TContentProblem['path'],
  level: TContentProblem['level'] = RULE_LEVEL.ERROR,
): TContentProblem => ({
  path,
  level,
  code: CONTENT_RULE.REQUIRED,
  params: {},
});

describe(findContentFieldProblem, () => {
  it('prefers an error over a warning on the same field', () => {
    const warning = mockProblem(NESTED_PATH, RULE_LEVEL.WARNING);
    const error = mockProblem([...NESTED_PATH, { _key: 'en' }, 'value']);

    expect(findContentFieldProblem([warning, error], NESTED_PATH, false)).toBe(
      error,
    );
  });

  it('gives a group only the problems on the group itself', () => {
    const nested = mockProblem(NESTED_PATH);

    expect(findContentFieldProblem([nested], GROUP_PATH, true)).toBeUndefined();
  });
});
