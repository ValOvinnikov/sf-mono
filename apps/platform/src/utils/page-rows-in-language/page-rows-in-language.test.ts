import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { pageRowsInLanguage } from './page-rows-in-language';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_HOME_TYPE = 'page_home';
const MOCK_ENGLISH_HOME = mockPageListRow({ type: MOCK_HOME_TYPE });
const MOCK_DUTCH_HOME = mockPageListRow({ type: MOCK_HOME_TYPE, language: NL });
const MOCK_ENGLISH_TOPIC_INDEX = mockPageListRow({ type: 'page_topicIndex' });
const MOCK_ENGLISH_TOPIC = mockPageListRow({ type: 'page_topic' });
const MOCK_DUTCH_LANDING = mockPageListRow({ language: NL });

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
