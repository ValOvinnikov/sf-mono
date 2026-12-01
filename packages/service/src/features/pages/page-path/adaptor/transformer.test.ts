import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  MOCK_TAG_SLUG,
  MOCK_TOPIC_SLUG,
} from '@shinefold/service/testing/entities/fixtures';
import {
  MOCK_POST_HREF,
  MOCK_POST_SLUG,
} from '@shinefold/service/testing/shared/fixtures';
import {
  MOCK_ABOUT_SLUG,
  MOCK_TEAM_SLUG,
} from '@shinefold/service/testing/shared/translated-pages-dataset';

import { toDraftPagePath, type TRawDraftPagePath } from './transformer';

const { NL } = LOCALE_ISO_CODES;
const MOCK_DOCUMENT_SLUG = 'terms';

describe(toDraftPagePath, () => {
  it.each<[TRawDraftPagePath['_type'], string | null, string]>([
    ['page_home', null, '/'],
    ['page_postIndex', null, '/blog'],
    ['page_topicIndex', null, '/topics'],
    ['page_tagIndex', null, '/tags'],
    ['page_privacyIndex', null, '/privacy'],
    ['page_legalIndex', null, '/legal'],
    ['page_cookieStatement', null, '/legal/cookie-statement'],
    ['page_topic', MOCK_TOPIC_SLUG, '/topics/engineering'],
    ['page_tag', MOCK_TAG_SLUG, '/tags/typescript'],
    ['page_privacyDocument', MOCK_DOCUMENT_SLUG, '/privacy/terms'],
    ['page_legalDocument', MOCK_DOCUMENT_SLUG, '/legal/terms'],
    ['page_post', MOCK_POST_SLUG, MOCK_POST_HREF],
    ['page_landing', `${MOCK_ABOUT_SLUG}/${MOCK_TEAM_SLUG}`, '/about-us/team'],
  ])('builds the address of a %s', (_type, path, href) => {
    expect(toDraftPagePath({ _type, path, language: NL })).toEqual({
      href,
      locale: NL,
    });
  });

  it.each<TRawDraftPagePath['_type']>(['page_topic', 'page_post'])(
    'builds no address for a %s with no path yet',
    (_type) => {
      expect(
        toDraftPagePath({ _type, path: null, language: NL }),
      ).toBeUndefined();
    },
  );
});
