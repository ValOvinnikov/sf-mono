import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import {
  MOCK_MEMBER_KEY,
  MOCK_SOCIAL_LINKS_PATH,
} from '@platform/testing/content-editor/fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  RULE_LEVEL,
} from '@shinefold/config/constants';

import {
  fieldProblems,
  findContentFieldProblem,
  findMemberWarning,
} from './content-field-problem';

const MOCK_GROUP_PATH = ['headingBlock'];
const MOCK_NESTED_PATH = [...MOCK_GROUP_PATH, POST_FIELD.SUPPORTING_TEXT];

describe(findContentFieldProblem, () => {
  it('prefers an error over a warning on the same field', () => {
    const warning = mockContentProblem(MOCK_NESTED_PATH, RULE_LEVEL.WARNING);
    const error = mockContentProblem([...MOCK_NESTED_PATH, { _key: 'en' }]);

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

describe(findMemberWarning, () => {
  it('finds a warning on the member itself only', () => {
    const memberPath = [...MOCK_SOCIAL_LINKS_PATH, { _key: MOCK_MEMBER_KEY }];
    const warning = mockContentProblem(memberPath, RULE_LEVEL.WARNING);
    const error = mockContentProblem(memberPath);
    const nested = mockContentProblem(
      [...memberPath, 'title'],
      RULE_LEVEL.WARNING,
    );

    expect(findMemberWarning([nested, error, warning], memberPath)).toBe(
      warning,
    );
  });
});

describe(fieldProblems, () => {
  const MOCK_TITLE_PATH = [POST_FIELD.TITLE];
  const scope = {
    path: MOCK_TITLE_PATH,
    kind: CONTENT_FIELD_KIND.STRING,
    language: LOCALE_ISO_CODES.NL,
    document: {},
    defaultLanguage: LOCALE_ISO_CODES.EN,
  };
  const defaultLanguageEmpty = {
    ...mockContentProblem(MOCK_TITLE_PATH),
    code: CONTENT_RULE.DEFAULT_LANGUAGE_FILLED,
  };

  it('leaves out a problem with the default language from another language’s view', () => {
    expect(fieldProblems([defaultLanguageEmpty], scope)).toEqual([]);
  });

  it('keeps a problem with the default language in its own view', () => {
    expect(
      fieldProblems([defaultLanguageEmpty], {
        ...scope,
        language: LOCALE_ISO_CODES.EN,
      }),
    ).toEqual([defaultLanguageEmpty]);
  });

  it('leaves a warning to the rich-text member that shows it', () => {
    const bodyPath = [POST_FIELD.CONTENT];
    const memberWarning = mockContentProblem(
      [...bodyPath, { _key: MOCK_MEMBER_KEY }],
      RULE_LEVEL.WARNING,
    );
    const memberError = mockContentProblem([
      ...bodyPath,
      { _key: MOCK_MEMBER_KEY },
    ]);

    expect(
      fieldProblems([memberWarning, memberError], {
        ...scope,
        path: bodyPath,
        kind: CONTENT_FIELD_KIND.RICH_TEXT,
        language: undefined,
      }),
    ).toEqual([memberError]);
  });
});
