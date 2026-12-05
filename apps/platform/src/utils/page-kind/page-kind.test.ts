import { PAGE_KIND } from '@platform/constants/page-kind';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';

import { pageTreeRowKind, pageTypeKind } from './page-kind';

describe(pageTypeKind, () => {
  it.each([
    ['page_home', PAGE_KIND.HOME],
    ['page_landing', PAGE_KIND.PAGE],
    [POST_PAGE_TYPE, PAGE_KIND.POST],
    ['page_postIndex', PAGE_KIND.BLOG],
    ['page_topicIndex', PAGE_KIND.TOPICS],
    ['page_topic', PAGE_KIND.TOPIC],
    ['page_tagIndex', PAGE_KIND.TAGS],
    ['page_tag', PAGE_KIND.TAG],
    ['page_legalIndex', PAGE_KIND.LEGAL],
    ['page_legalDocument', PAGE_KIND.LEGAL],
    ['page_privacyIndex', PAGE_KIND.PRIVACY],
    ['page_privacyDocument', PAGE_KIND.PRIVACY],
    ['page_cookieStatement', PAGE_KIND.COOKIES],
  ])('gives %s the %s kind', (type, kind) => {
    expect(pageTypeKind(type)).toBe(kind);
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
