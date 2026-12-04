import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { pageRowsInLanguage } from './page-rows-in-language';

const { EN, NL } = LOCALE_ISO_CODES;
const HOME_TYPE = 'page_home';
const TOPIC_INDEX_TYPE = 'page_topicIndex';
const ENGLISH_HOME = mockPageListRow({ type: HOME_TYPE });
const DUTCH_HOME = mockPageListRow({ type: HOME_TYPE, language: NL });
const ENGLISH_TOPIC_INDEX = mockPageListRow({ type: TOPIC_INDEX_TYPE });
const ENGLISH_TOPIC = mockPageListRow({ type: 'page_topic' });
const DUTCH_LANDING = mockPageListRow({ language: NL });

describe(pageRowsInLanguage, () => {
  it('fills a once-per-language page the shown language lacks from the default', () => {
    const rows = pageRowsInLanguage(
      [
        ENGLISH_HOME,
        DUTCH_HOME,
        ENGLISH_TOPIC_INDEX,
        ENGLISH_TOPIC,
        DUTCH_LANDING,
      ],
      [HOME_TYPE, TOPIC_INDEX_TYPE],
      { defaultLanguage: EN, shownLanguage: NL },
    );

    expect(rows).toEqual([DUTCH_HOME, ENGLISH_TOPIC_INDEX, DUTCH_LANDING]);
  });
});
