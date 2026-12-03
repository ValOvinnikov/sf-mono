import {
  MOCK_CONTENT_LANGUAGES,
  mockPageHref,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { buildPageTree } from '@platform/utils/page-tree/page-tree';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

const MOCK_TOPIC_INDEX = mockPageListRow({ type: 'page_topicIndex' });
const MOCK_TOPIC_B = mockPageListRow({ type: 'page_topic', title: 'Beta' });
const MOCK_TOPIC_A = mockPageListRow({ type: 'page_topic', title: 'Alpha' });
const MOCK_COOKIES = mockPageListRow({ type: 'page_cookieStatement' });
const MOCK_PARENT = mockPageListRow({ slug: 'about', orderRank: '0|b' });
const MOCK_RANKED = mockPageListRow({ orderRank: '0|a' });
const MOCK_UNRANKED = mockPageListRow();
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

describe('buildPageTree', () => {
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

  it('orders added pages by rank, unranked last', () => {
    expect(buildTree().added.map(({ id }) => id)).toEqual([
      MOCK_RANKED.id,
      MOCK_PARENT.id,
      MOCK_UNRANKED.id,
    ]);
  });

  it('nests a sub-page under its parent with the chained address', () => {
    const parent = buildTree().added.find(({ id }) => id === MOCK_PARENT.id);

    expect(parent?.children).toEqual([
      expect.objectContaining({
        id: MOCK_CHILD.id,
        parentId: MOCK_PARENT.id,
        address: expect.stringMatching(/\/about\/team$/),
      }),
    ]);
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

    expect(added.map(({ id, parentId }) => ({ id, parentId }))).toEqual(
      expect.arrayContaining([
        { id: first.id, parentId: null },
        { id: second.id, parentId: null },
      ]),
    );
  });
});
