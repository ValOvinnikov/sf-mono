import {
  MOCK_MEMBER_KEY,
  MOCK_SOCIAL_LINKS_PATH,
} from '@platform/testing/content-editor/fixtures';
import { CONTENT_RULE, RULE_LEVEL } from '@shinefold/config/constants';
import type { TContentProblem } from '@shinefold/config/content-model';

import { findContentFieldProblem } from './content-field-problem';

const MOCK_GROUP_PATH = ['headingBlock'];
const MOCK_NESTED_PATH = [...MOCK_GROUP_PATH, 'supportingText'];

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
    const warning = mockProblem(MOCK_NESTED_PATH, RULE_LEVEL.WARNING);
    const error = mockProblem([...MOCK_NESTED_PATH, { _key: 'en' }, 'value']);

    expect(
      findContentFieldProblem([warning, error], MOCK_NESTED_PATH, false),
    ).toBe(error);
  });

  it('gives a group only the problems on the group itself', () => {
    const nested = mockProblem(MOCK_NESTED_PATH);

    expect(
      findContentFieldProblem([nested], MOCK_GROUP_PATH, true),
    ).toBeUndefined();
  });

  it('gives a list its own problems but not its members’ ones', () => {
    const own = mockProblem(MOCK_SOCIAL_LINKS_PATH);
    const member = mockProblem([
      ...MOCK_SOCIAL_LINKS_PATH,
      { _key: MOCK_MEMBER_KEY },
      'title',
    ]);

    expect(
      findContentFieldProblem([member, own], MOCK_SOCIAL_LINKS_PATH, true),
    ).toBe(own);
  });
});
