import { PAGE_KIND } from '@platform/constants/page-kind';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';

import { pageTreeRowKind, pageTypeKind } from './page-kind';

describe(pageTypeKind, () => {
  it.each([
    ['page_legalIndex', 'page_legalDocument'],
    ['page_privacyIndex', 'page_privacyDocument'],
  ])('gives %s and its documents one kind', (listType, documentType) => {
    expect(pageTypeKind(listType)).toBe(pageTypeKind(documentType));
  });

  it('gives a document that is not a page no kind', () => {
    expect(pageTypeKind('person')).toBeUndefined();
  });
});

describe(pageTreeRowKind, () => {
  it('gives an added page with no sub-pages the page kind', () => {
    expect(pageTreeRowKind(mockPageTreeRow())).toBe(PAGE_KIND.PAGE);
  });

  it('gives an added page with sub-pages the parent page kind', () => {
    const row = mockPageTreeRow({ children: [mockPageTreeRow()] });

    expect(pageTreeRowKind(row)).toBe(PAGE_KIND.PARENT_PAGE);
  });

  it('gives an added page with its sidebar on the guide kind, sub-pages or not', () => {
    const row = mockPageTreeRow({
      isGuide: true,
      children: [mockPageTreeRow()],
    });

    expect(pageTreeRowKind(row)).toBe(PAGE_KIND.GUIDE);
  });

  it('keeps the kind of its type for a site page with pages under it', () => {
    const row = mockPageTreeRow({
      type: 'page_topicIndex',
      children: [mockPageTreeRow({ type: 'page_topic' })],
    });

    expect(pageTreeRowKind(row)).toBe(PAGE_KIND.TOPICS);
  });
});
