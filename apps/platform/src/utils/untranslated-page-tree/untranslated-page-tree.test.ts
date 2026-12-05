import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import {
  countUntranslatedPages,
  untranslatedPageTree,
} from './untranslated-page-tree';

const { NL } = LOCALE_ISO_CODES;

const mockUntranslatedRow = () => mockPageTreeRow({ missingLanguages: [NL] });

const MOCK_UNTRANSLATED_CHILD = mockUntranslatedRow();
const MOCK_PARENT = mockPageTreeRow({ children: [MOCK_UNTRANSLATED_CHILD] });
const MOCK_TRANSLATED = mockPageTreeRow();
const MOCK_GUIDE = mockPageTreeRow({
  isGuide: true,
  children: [mockUntranslatedRow()],
});
const MOCK_UNTRANSLATED_HOME = mockUntranslatedRow();
const MOCK_TREE = {
  site: [MOCK_UNTRANSLATED_HOME],
  added: [MOCK_PARENT, MOCK_TRANSLATED, MOCK_GUIDE],
  legal: [MOCK_TRANSLATED],
};

describe(untranslatedPageTree, () => {
  it('keeps the untranslated pages, the parents above them and a guide holding any', () => {
    expect(untranslatedPageTree(MOCK_TREE)).toEqual({
      site: [MOCK_UNTRANSLATED_HOME],
      added: [
        { ...MOCK_PARENT, children: [MOCK_UNTRANSLATED_CHILD] },
        MOCK_GUIDE,
      ],
      legal: [],
    });
  });
});

describe(countUntranslatedPages, () => {
  it('counts every untranslated page, a guide’s included', () => {
    expect(countUntranslatedPages(MOCK_TREE)).toBe(3);
  });
});
