import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockReference } from '@shinefold/config/testing/content-model/content-value';

import { CONTENT_RULE, POST_SOURCE } from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';

import { heroBlogModule } from './hero-blog';

const MOCK_TITLE = 'Hero';

const validateHero = (postSource: string, post?: object) =>
  validateContentDocument(
    {
      _type: heroBlogModule.name,
      title: MOCK_TITLE,
      postSource,
      post,
    },
    mockContentModelContext(),
  ).filter(({ code }) => code === CONTENT_RULE.HERO_PINNED_POST_REQUIRED);

describe(heroBlogModule.name, () => {
  it('reports a pinned source with no post on the post field', () => {
    expect(validateHero(POST_SOURCE.PINNED)).toEqual([
      expect.objectContaining({ path: ['post'] }),
    ]);
  });

  it.each([
    {
      case: 'a pinned source with a post',
      postSource: POST_SOURCE.PINNED,
      post: { _type: 'reference', ...mockReference() },
    },
    {
      case: 'the newest featured source with no post',
      postSource: POST_SOURCE.NEWEST_FEATURED,
      post: undefined,
    },
  ])('passes $case', ({ postSource, post }) => {
    expect(validateHero(postSource, post)).toEqual([]);
  });
});
