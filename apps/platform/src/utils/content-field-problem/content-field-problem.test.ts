import {
  MOCK_MEMBER_KEY,
  MOCK_SOCIAL_LINKS_PATH,
} from '@platform/testing/content-editor/fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import { RULE_LEVEL } from '@shinefold/config/constants';

import { findContentFieldProblem } from './content-field-problem';

const MOCK_GROUP_PATH = ['headingBlock'];
const MOCK_NESTED_PATH = [...MOCK_GROUP_PATH, 'supportingText'];

describe(findContentFieldProblem, () => {
  it('prefers an error over a warning on the same field', () => {
    const warning = mockContentProblem(MOCK_NESTED_PATH, RULE_LEVEL.WARNING);
    const error = mockContentProblem([
      ...MOCK_NESTED_PATH,
      { _key: 'en' },
      'value',
    ]);

    expect(
      findContentFieldProblem([warning, error], MOCK_NESTED_PATH, false),
    ).toBe(error);
  });

  it('gives a group only the problems on the group itself', () => {
    const nested = mockContentProblem(MOCK_NESTED_PATH);

    expect(
      findContentFieldProblem([nested], MOCK_GROUP_PATH, true),
    ).toBeUndefined();
  });

  it('gives a list its own problems but not its members’ ones', () => {
    const own = mockContentProblem(MOCK_SOCIAL_LINKS_PATH);
    const member = mockContentProblem([
      ...MOCK_SOCIAL_LINKS_PATH,
      { _key: MOCK_MEMBER_KEY },
      'title',
    ]);

    expect(
      findContentFieldProblem([member, own], MOCK_SOCIAL_LINKS_PATH, true),
    ).toBe(own);
  });
});
