import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  MOCK_TOPIC_ID,
  MOCK_TOPIC_SLUG,
} from '@shinefold/service/testing/entities/fixtures';
import { MOCK_MODULE_ID } from '@shinefold/service/testing/modules/fixtures';
import { MOCK_HOME_PAGE_ID } from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_MISSING_ID,
  MOCK_POST_ID,
  MOCK_POST_SLUG,
} from '@shinefold/service/testing/shared/fixtures';
import { evaluateGroqExpression } from '@shinefold/service/testing/shared/groq';
import {
  MOCK_ABOUT_NL_PAGE_ID,
  MOCK_ABOUT_NL_SLUG,
  MOCK_TEAM_NL_PAGE_ID,
  MOCK_TEAM_SLUG,
  mockLandingPageDocument,
} from '@shinefold/service/testing/shared/translated-pages-dataset';

import { draftPagePathQuery } from './query';

const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_ORPHAN_PAGE_ID = 'orphan-nl';
const MOCK_SLUGLESS_TOPIC_ID = 'topic-slugless';

const dataset = [
  {
    _id: MOCK_POST_ID,
    _type: 'page_post',
    language: EN,
    slug: { current: MOCK_POST_SLUG },
  },
  mockLandingPageDocument(MOCK_ABOUT_NL_PAGE_ID, NL, MOCK_ABOUT_NL_SLUG),
  {
    ...mockLandingPageDocument(MOCK_TEAM_NL_PAGE_ID, NL, MOCK_TEAM_SLUG),
    parent: { _type: 'reference', _ref: MOCK_ABOUT_NL_PAGE_ID },
  },
  {
    ...mockLandingPageDocument(MOCK_ORPHAN_PAGE_ID, NL, MOCK_TEAM_SLUG),
    parent: { _type: 'reference', _ref: MOCK_MISSING_ID },
  },
  { _id: MOCK_HOME_PAGE_ID, _type: 'page_home' },
  {
    _id: MOCK_TOPIC_ID,
    _type: 'page_topic',
    language: NL,
    slug: { current: MOCK_TOPIC_SLUG },
  },
  { _id: MOCK_SLUGLESS_TOPIC_ID, _type: 'page_topic', language: NL },
  { _id: MOCK_MODULE_ID, _type: 'module_hero', language: EN },
];

function run(id: string): Promise<unknown> {
  return evaluateGroqExpression(draftPagePathQuery.query, dataset, null, {
    id,
    defaultLocale: NL,
  });
}

describe('draftPagePathQuery', () => {
  it("reads a post's slug and language", async () => {
    expect(await run(MOCK_POST_ID)).toEqual({
      _type: 'page_post',
      path: MOCK_POST_SLUG,
      language: EN,
    });
  });

  it("reads a nested landing page's full path", async () => {
    expect(await run(MOCK_TEAM_NL_PAGE_ID)).toEqual({
      _type: 'page_landing',
      path: `${MOCK_ABOUT_NL_SLUG}/${MOCK_TEAM_SLUG}`,
      language: NL,
    });
  });

  it('reads no path for a landing page whose parent is gone', async () => {
    expect(await run(MOCK_ORPHAN_PAGE_ID)).toEqual({
      _type: 'page_landing',
      path: null,
      language: NL,
    });
  });

  it("reads a topic's slug and language", async () => {
    expect(await run(MOCK_TOPIC_ID)).toEqual({
      _type: 'page_topic',
      path: MOCK_TOPIC_SLUG,
      language: NL,
    });
  });

  it('reads no path for a topic with no slug yet', async () => {
    expect(await run(MOCK_SLUGLESS_TOPIC_ID)).toEqual({
      _type: 'page_topic',
      path: null,
      language: NL,
    });
  });

  it("reads a home page with no language in the site's default language", async () => {
    expect(await run(MOCK_HOME_PAGE_ID)).toEqual({
      _type: 'page_home',
      path: null,
      language: NL,
    });
  });

  it.each([
    ['a document that is not a page', MOCK_MODULE_ID],
    ['an unknown id', MOCK_MISSING_ID],
  ])('resolves nothing for %s', async (_label, id) => {
    expect(await run(id)).toBeNull();
  });

  it('rejects a document with no language', () => {
    expect(() =>
      draftPagePathQuery.parse({
        _type: 'page_post',
        path: MOCK_POST_SLUG,
        language: null,
      }),
    ).toThrow();
  });
});
