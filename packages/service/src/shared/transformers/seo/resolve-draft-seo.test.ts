import { faker } from '@faker-js/faker';
import {
  MOCK_DRAFT_READ,
  MOCK_PUBLISHED_READ,
} from '@shinefold/service/testing/shared/draft-read';
import { mockRawSeo } from '@shinefold/service/testing/shared/fixtures';

import { resolveDraftSeo } from './resolve-draft-seo';

faker.seed(9010);

const MOCK_META_TITLE = faker.lorem.words(4);
const MOCK_DRAFT_TITLE = faker.lorem.words(2);
const MOCK_DESCRIPTION = faker.lorem.sentence();

describe(resolveDraftSeo, () => {
  it('uses the authored meta title over the draft title', () => {
    const raw = mockRawSeo({ metaTitle: MOCK_META_TITLE });

    expect(
      resolveDraftSeo(raw, MOCK_DRAFT_TITLE, MOCK_PUBLISHED_READ).title,
    ).toBe(MOCK_META_TITLE);
  });

  it.each([
    ['no SEO', null],
    [
      'a description but no meta title',
      { ...mockRawSeo({ metaDescription: MOCK_DESCRIPTION }), metaTitle: null },
    ],
  ])('throws on a published read with %s', (_, raw) => {
    expect(() =>
      resolveDraftSeo(raw, MOCK_DRAFT_TITLE, MOCK_PUBLISHED_READ),
    ).toThrow();
  });

  it('titles a draft with a description but no meta title after the draft title', () => {
    const raw = {
      ...mockRawSeo({ metaDescription: MOCK_DESCRIPTION }),
      metaTitle: null,
    };

    expect(
      resolveDraftSeo(raw, MOCK_DRAFT_TITLE, MOCK_DRAFT_READ),
    ).toMatchObject({
      title: MOCK_DRAFT_TITLE,
      description: MOCK_DESCRIPTION,
    });
  });
});
