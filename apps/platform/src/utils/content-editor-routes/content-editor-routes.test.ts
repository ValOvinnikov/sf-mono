import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { DUTCH_QUERY } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { toContentPathKey } from '@platform/utils/content-path/content-path';

import {
  contentEditorRoutes,
  contentFieldHref,
  contentSectionPathOf,
  documentEditorHref,
} from './content-editor-routes';

const MOCK_FIELD_PATH = toContentPathKey([
  'items',
  { _key: MOCK_MEMBER_KEY },
  'headerAction',
]);

describe(contentSectionPathOf, () => {
  it.each([
    {
      where: 'the dashboard',
      pathname: contentEditorRoutes.dashboardContentDocument(
        CONTENT_SECTION.PAGES,
        MOCK_CONTENT_DOCUMENT_ID,
      ),
      expected: contentEditorRoutes.dashboardContent(CONTENT_SECTION.PEOPLE),
    },
    {
      where: 'a tenant',
      pathname: contentEditorRoutes.tenantContent(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PAGES,
      ),
      expected: contentEditorRoutes.tenantContent(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PEOPLE,
      ),
    },
  ])(
    'points another section at $where it is read from',
    ({ pathname, expected }) => {
      expect(contentSectionPathOf(pathname)(CONTENT_SECTION.PEOPLE)).toBe(
        expected,
      );
    },
  );
});

describe(contentFieldHref, () => {
  const editorHref = contentEditorRoutes.dashboardContentDocument(
    CONTENT_SECTION.PAGES,
    MOCK_CONTENT_DOCUMENT_ID,
  );

  it('carries the field to reveal', () => {
    const [path, query] = contentFieldHref(editorHref, MOCK_FIELD_PATH).split(
      '?',
    );

    expect(path).toBe(editorHref);
    expect(
      new URLSearchParams(query).get(CONTENT_EDITOR_SEARCH_PARAM.FIELD),
    ).toBe(MOCK_FIELD_PATH);
  });

  it('keeps the query the editor address already has', () => {
    const [path, query] = contentFieldHref(
      `${editorHref}?${DUTCH_QUERY}`,
      MOCK_FIELD_PATH,
    ).split('?');

    expect(path).toBe(editorHref);
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      ...Object.fromEntries(new URLSearchParams(DUTCH_QUERY)),
      [CONTENT_EDITOR_SEARCH_PARAM.FIELD]: MOCK_FIELD_PATH,
    });
  });

  it('leaves the editor address alone when there is no field', () => {
    expect(contentFieldHref(editorHref, '')).toBe(editorHref);
  });
});

describe(documentEditorHref, () => {
  const sectionPath = contentSectionPathOf(
    contentEditorRoutes.tenantContent(MOCK_TENANT_ID, CONTENT_SECTION.PAGES),
  );

  it("opens a document in its type's section", () => {
    expect(
      documentEditorHref(sectionPath, {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: ADDED_PAGE_TYPE,
      }),
    ).toBe(
      contentEditorRoutes.tenantContentDocument(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PAGES,
        MOCK_CONTENT_DOCUMENT_ID,
      ),
    );
  });

  it('gives no address for a type with no section', () => {
    expect(
      documentEditorHref(sectionPath, {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: MOCK_FIELD_PATH,
      }),
    ).toBeUndefined();
  });
});
