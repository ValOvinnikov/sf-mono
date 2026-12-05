import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import {
  listedPageRows,
  pageRowsInLanguage,
  untranslatedPageRows,
} from './page-rows-in-language';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_HOME_TYPE = 'page_home';
const MOCK_ENGLISH_HOME = mockPageListRow({ type: MOCK_HOME_TYPE });
const MOCK_DUTCH_HOME = mockPageListRow({ type: MOCK_HOME_TYPE, language: NL });
const MOCK_ENGLISH_TOPIC_INDEX = mockPageListRow({ type: 'page_topicIndex' });
const MOCK_ENGLISH_TOPIC = mockPageListRow({ type: 'page_topic' });
const MOCK_DUTCH_LANDING = mockPageListRow({ language: NL });
const MOCK_GROUP_ID = mockPageId();
const MOCK_ENGLISH_PARENT = mockPageListRow({
  translationGroupId: MOCK_GROUP_ID,
});
const MOCK_DUTCH_PARENT = mockPageListRow({
  language: NL,
  translationGroupId: MOCK_GROUP_ID,
});
const MOCK_ENGLISH_CHILD = mockPageListRow({
  parentId: MOCK_ENGLISH_PARENT.id,
});
const MOCK_DUTCH_SHOWN = { defaultLanguage: EN, shownLanguage: NL };

describe(pageRowsInLanguage, () => {
  it('fills a once-per-language page the shown language lacks from the default', () => {
    const rows = pageRowsInLanguage(
      [
        MOCK_ENGLISH_HOME,
        MOCK_DUTCH_HOME,
        MOCK_ENGLISH_TOPIC_INDEX,
        MOCK_ENGLISH_TOPIC,
        MOCK_DUTCH_LANDING,
      ],
      { defaultLanguage: EN, shownLanguage: NL },
    );

    expect(rows).toEqual([
      MOCK_DUTCH_HOME,
      MOCK_ENGLISH_TOPIC_INDEX,
      MOCK_DUTCH_LANDING,
    ]);
  });
});

describe(untranslatedPageRows, () => {
  it('finds the default-language pages with no version in the shown language', () => {
    const rows = untranslatedPageRows(
      [
        MOCK_ENGLISH_HOME,
        MOCK_DUTCH_HOME,
        MOCK_ENGLISH_TOPIC_INDEX,
        MOCK_ENGLISH_PARENT,
        MOCK_DUTCH_PARENT,
        MOCK_ENGLISH_CHILD,
      ],
      MOCK_DUTCH_SHOWN,
    );

    expect(rows).toEqual([MOCK_ENGLISH_TOPIC_INDEX, MOCK_ENGLISH_CHILD]);
  });

  it('finds none in the default language', () => {
    const rows = untranslatedPageRows([MOCK_ENGLISH_CHILD], {
      defaultLanguage: EN,
      shownLanguage: EN,
    });

    expect(rows).toEqual([]);
  });
});

describe(listedPageRows, () => {
  const MOCK_ROWS = [
    MOCK_ENGLISH_PARENT,
    MOCK_DUTCH_PARENT,
    MOCK_ENGLISH_CHILD,
  ];

  it('places an untranslated page under its parent’s shown version', () => {
    const rows = listedPageRows(MOCK_ROWS, MOCK_DUTCH_SHOWN, true);

    expect(rows).toEqual([
      { ...MOCK_DUTCH_PARENT, isUntranslated: false },
      {
        ...MOCK_ENGLISH_CHILD,
        isUntranslated: true,
        parentId: MOCK_DUTCH_PARENT.id,
      },
    ]);
  });

  it('leaves untranslated pages out unless asked for', () => {
    const rows = listedPageRows(MOCK_ROWS, MOCK_DUTCH_SHOWN, false);

    expect(rows).toEqual([{ ...MOCK_DUTCH_PARENT, isUntranslated: false }]);
  });
});
