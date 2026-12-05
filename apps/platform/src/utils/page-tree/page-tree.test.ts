import {
  MOCK_CONTENT_LANGUAGES,
  MOCK_TITLE_CAPITAL_SECOND,
  MOCK_TITLE_LOWERCASE_FIRST,
  MOCK_TITLE_THIRD,
  mockPageHref,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { buildPageTree } from '@platform/utils/page-tree/page-tree';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { sortBy } from 'remeda';

const { NL } = LOCALE_ISO_CODES;

const MOCK_TOPIC_INDEX = mockPageListRow({ type: 'page_topicIndex' });
const MOCK_TITLE_A = MOCK_TITLE_LOWERCASE_FIRST;
const MOCK_TITLE_B = MOCK_TITLE_CAPITAL_SECOND;
const MOCK_RANK_FIRST = '0|a';
const MOCK_RANK_SECOND = '0|b';

const MOCK_TOPIC_B = mockPageListRow({
  type: 'page_topic',
  title: MOCK_TITLE_B,
});
const MOCK_TOPIC_A = mockPageListRow({
  type: 'page_topic',
  title: MOCK_TITLE_A,
});
const MOCK_COOKIES = mockPageListRow({ type: 'page_cookieStatement' });
const MOCK_PARENT = mockPageListRow({
  slug: 'about',
  title: MOCK_TITLE_THIRD,
  orderRank: MOCK_RANK_FIRST,
});
const MOCK_RANKED = mockPageListRow({
  title: MOCK_TITLE_B,
  orderRank: MOCK_RANK_SECOND,
});
const MOCK_UNRANKED = mockPageListRow({ title: MOCK_TITLE_A });
const MOCK_CHILD = mockPageListRow({ slug: 'team', parentId: MOCK_PARENT.id });
const MOCK_TRANSLATION = mockPageListRow({ language: LOCALE_ISO_CODES.DE });

const buildTree = () =>
  buildPageTree(
    [
      MOCK_TOPIC_B,
      MOCK_COOKIES,
      MOCK_UNRANKED,
      MOCK_CHILD,
      MOCK_TOPIC_INDEX,
      MOCK_PARENT,
      MOCK_TOPIC_A,
      MOCK_RANKED,
      MOCK_TRANSLATION,
    ],
    MOCK_CONTENT_LANGUAGES,
    mockPageHref,
  );

describe(buildPageTree, () => {
  it('nests fixed children under their index, sorted by title', () => {
    const { site } = buildTree();

    expect(site.map(({ id }) => id)).toEqual([MOCK_TOPIC_INDEX.id]);
    expect(site[0]?.children.map(({ id }) => id)).toEqual([
      MOCK_TOPIC_A.id,
      MOCK_TOPIC_B.id,
    ]);
  });

  it('puts the cookie statement among the legal pages', () => {
    expect(buildTree().legal.map(({ id }) => id)).toEqual([MOCK_COOKIES.id]);
  });

  it('lists top-level added pages by title in the list language, whatever their rank', () => {
    expect(buildTree().added.map(({ id }) => id)).toEqual([
      MOCK_UNRANKED.id,
      MOCK_RANKED.id,
      MOCK_PARENT.id,
    ]);
  });

  it('orders sub-pages by rank, unranked last', () => {
    const unranked = mockPageListRow({
      title: MOCK_TITLE_A,
      parentId: MOCK_PARENT.id,
    });
    const second = mockPageListRow({
      title: MOCK_TITLE_A,
      parentId: MOCK_PARENT.id,
      orderRank: MOCK_RANK_SECOND,
    });
    const first = mockPageListRow({
      title: MOCK_TITLE_B,
      parentId: MOCK_PARENT.id,
      orderRank: MOCK_RANK_FIRST,
    });

    const [parent] = buildPageTree(
      [MOCK_PARENT, unranked, second, first],
      MOCK_CONTENT_LANGUAGES,
      mockPageHref,
    ).added;

    expect(parent?.children.map(({ id }) => id)).toEqual([
      first.id,
      second.id,
      unranked.id,
    ]);
  });

  it('nests a sub-page under its parent with the chained address', () => {
    const parent = buildTree().added.find(({ id }) => id === MOCK_PARENT.id);
    const [child] = parent?.children ?? [];

    expect(parent?.children).toHaveLength(1);
    expect(child?.id).toBe(MOCK_CHILD.id);
    expect(child?.parentId).toBe(MOCK_PARENT.id);
    expect(child?.address).toMatch(/\/about\/team$/);
  });

  it('leaves out translations', () => {
    const { site, added, legal } = buildTree();
    const ids = [...site, ...added, ...legal].map(({ id }) => id);

    expect(ids).not.toContain(MOCK_TRANSLATION.id);
  });

  it('shows pages whose parents point at each other at the top level', () => {
    const first = mockPageListRow({ slug: 'first' });
    const second = mockPageListRow({ slug: 'second', parentId: first.id });
    const looped = { ...first, parentId: second.id };

    const { added } = buildPageTree(
      [looped, second],
      MOCK_CONTENT_LANGUAGES,
      mockPageHref,
    );

    expect(
      sortBy(
        added.map(({ id, parentId }) => ({ id, parentId })),
        ({ id }) => id,
      ),
    ).toEqual(
      sortBy(
        [
          { id: first.id, parentId: null },
          { id: second.id, parentId: null },
        ],
        ({ id }) => id,
      ),
    );
  });

  describe('in a language other than the default', () => {
    const MOCK_DUTCH_HOME = mockPageListRow({
      type: 'page_home',
      language: NL,
    });
    const MOCK_ENGLISH_HOME = mockPageListRow({ type: 'page_home' });
    const MOCK_ENGLISH_LANDING = mockPageListRow();
    const MOCK_DUTCH_LANDING = mockPageListRow({ language: NL });

    const buildDutchTree = () =>
      buildPageTree(
        [
          MOCK_ENGLISH_HOME,
          MOCK_DUTCH_HOME,
          MOCK_TOPIC_INDEX,
          MOCK_TOPIC_A,
          MOCK_ENGLISH_LANDING,
          MOCK_DUTCH_LANDING,
        ],
        MOCK_CONTENT_LANGUAGES,
        mockPageHref,
        NL,
      );

    it('shows that language’s pages', () => {
      const { added } = buildDutchTree();

      expect(added.map(({ id }) => id)).toEqual([MOCK_DUTCH_LANDING.id]);
    });

    it('lists a page with no version in it, marked missing, when asked to', () => {
      const { added } = buildPageTree(
        [MOCK_ENGLISH_LANDING, MOCK_DUTCH_LANDING],
        MOCK_CONTENT_LANGUAGES,
        mockPageHref,
        NL,
        { listsUntranslated: true },
      );
      const english = added.find(({ id }) => id === MOCK_ENGLISH_LANDING.id);

      expect(english).toMatchObject({
        language: LOCALE_ISO_CODES.EN,
        languages: [LOCALE_ISO_CODES.EN, NL],
        missingLanguages: [NL],
      });
    });
  });
});
