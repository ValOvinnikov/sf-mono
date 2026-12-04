import {
  mockLinkDocument,
  mockLocalizedValue,
  MOCK_LINK_LABEL_FIELD,
} from '@platform/testing/content-editor/fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import { CONTENT_RULE, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { LOCALIZED_ENTRY_VALUE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { contentProblemLanguage } from './content-problem-language';

const problemFaker = createMockFaker(8514);
const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_DOCUMENT = mockLinkDocument({
  [MOCK_LINK_LABEL_FIELD]: mockLocalizedValue({
    [EN]: problemFaker.lorem.words(3),
    [NL]: problemFaker.lorem.words(3),
  }),
});

describe(contentProblemLanguage, () => {
  it('names the language whose value the problem is in', () => {
    const problem = mockContentProblem([
      MOCK_LINK_LABEL_FIELD,
      { _key: NL },
      LOCALIZED_ENTRY_VALUE_FIELD,
    ]);

    expect(contentProblemLanguage(MOCK_DOCUMENT, problem, EN)).toBe(NL);
  });

  it('opens the default language for the default-language rule', () => {
    const problem = {
      ...mockContentProblem([MOCK_LINK_LABEL_FIELD]),
      code: CONTENT_RULE.DEFAULT_LANGUAGE_FILLED,
    };

    expect(contentProblemLanguage(MOCK_DOCUMENT, problem, EN)).toBe(EN);
  });

  it('names no language for a field shared by every language', () => {
    const problem = mockContentProblem(['title']);

    expect(contentProblemLanguage(MOCK_DOCUMENT, problem, EN)).toBeUndefined();
  });
});
