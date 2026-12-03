import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { withKindTemplate } from './kind-template';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocuments: vi.fn(),
      countTemplatePages: vi.fn(),
    },
  },
}));

const MOCK_QUIET_TEMPLATE_ID = mockPageId();
const MOCK_BUSY_TEMPLATE_ID = mockPageId();
const MOCK_PAGE = { _id: mockPageId(), _type: ADDED_PAGE_TYPE };
const MOCK_SAVED_AT = new Date(0);

const { listContentDocuments, countTemplatePages } = vi.mocked(
  queries.contentDocuments,
);

const arrangeTemplates = (ids: string[], counts: Record<string, number>) => {
  listContentDocuments.mockResolvedValueOnce(
    ids.map((id) => ({
      document: { _id: id, _type: 'template_landing' },
      revision: 1,
      createdAt: MOCK_SAVED_AT,
      updatedAt: MOCK_SAVED_AT,
    })),
  );
  countTemplatePages.mockResolvedValueOnce(counts);
};

describe(withKindTemplate, () => {
  it('sets the template most of the kind’s pages already use', async () => {
    arrangeTemplates([MOCK_QUIET_TEMPLATE_ID, MOCK_BUSY_TEMPLATE_ID], {
      [MOCK_QUIET_TEMPLATE_ID]: 1,
      [MOCK_BUSY_TEMPLATE_ID]: 4,
    });

    await expect(withKindTemplate(MOCK_TENANT_ID, MOCK_PAGE)).resolves.toEqual({
      ...MOCK_PAGE,
      [TEMPLATE_FIELD]: reference(MOCK_BUSY_TEMPLATE_ID),
    });
    expect(listContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      CONTENT_COPY.PUBLISHED,
      'template_landing',
    );
  });

  it('leaves the document alone when the kind has no template yet', async () => {
    arrangeTemplates([], {});

    await expect(withKindTemplate(MOCK_TENANT_ID, MOCK_PAGE)).resolves.toEqual(
      MOCK_PAGE,
    );
  });

  it('skips the lookup for a type without a template field', async () => {
    const link = mockLinkDocument();

    await expect(withKindTemplate(MOCK_TENANT_ID, link)).resolves.toBe(link);
    expect(listContentDocuments).not.toHaveBeenCalled();
  });
});
