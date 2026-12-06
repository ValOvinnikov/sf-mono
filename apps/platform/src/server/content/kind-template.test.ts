import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { TEMPLATE_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { okResult } from '@shinefold/utils';

import { withKindTemplate } from './kind-template';
import { recordContentPublished } from './record-content-audit-event';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocuments: vi.fn(),
      countTemplatePages: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
      publishContentDocument: vi.fn(),
    },
  },
}));
vi.mock('./record-content-audit-event');

const kindFaker = createMockFaker(9033);
const tName = makeEnTranslator('templateList.pageTemplateName');
const MOCK_TENANT = mockTenant();
const MOCK_CREATOR = { tenant: MOCK_TENANT, userId: kindFaker.string.uuid() };
const MOCK_PAGE_TITLE = kindFaker.lorem.words(2);
const MOCK_QUIET_TEMPLATE_ID = mockPageId();
const MOCK_BUSY_TEMPLATE_ID = mockPageId();
const MOCK_TOPIC = { _id: mockPageId(), _type: 'page_topic' };
const MOCK_PAGE = {
  _id: mockPageId(),
  _type: ADDED_PAGE_TYPE,
  [TITLE_FIELD]: MOCK_PAGE_TITLE,
};
const MOCK_SAVED_AT = new Date(0);
const MOCK_REVISION = 1;

const {
  listContentDocuments,
  countTemplatePages,
  saveContentDocumentDraft,
  publishContentDocument,
} = vi.mocked(queries.contentDocuments);

const arrangeTemplates = (ids: string[], counts: Record<string, number>) => {
  listContentDocuments.mockResolvedValueOnce(
    ids.map((id) => ({
      document: { _id: id, _type: 'template_topic' },
      revision: MOCK_REVISION,
      createdAt: MOCK_SAVED_AT,
      updatedAt: MOCK_SAVED_AT,
    })),
  );
  countTemplatePages.mockResolvedValueOnce(counts);
};

const arrangeTemplateWrites = () => {
  saveContentDocumentDraft.mockResolvedValueOnce(
    okResult({ revision: MOCK_REVISION, updatedAt: MOCK_SAVED_AT }),
  );
  publishContentDocument.mockImplementationOnce(async (_tenantId, id) =>
    okResult({
      id,
      revision: MOCK_REVISION,
      before: undefined,
      after: { _id: id, _type: PAGE_TEMPLATE_TYPE },
    }),
  );
};

const savedTemplate = () => saveContentDocumentDraft.mock.calls[0]?.[1];

describe(withKindTemplate, () => {
  it('gives a topic page the template most topic pages already use', async () => {
    arrangeTemplates([MOCK_QUIET_TEMPLATE_ID, MOCK_BUSY_TEMPLATE_ID], {
      [MOCK_QUIET_TEMPLATE_ID]: 1,
      [MOCK_BUSY_TEMPLATE_ID]: 4,
    });

    await expect(withKindTemplate(MOCK_CREATOR, MOCK_TOPIC)).resolves.toEqual({
      ...MOCK_TOPIC,
      [TEMPLATE_FIELD]: reference(MOCK_BUSY_TEMPLATE_ID),
    });
    expect(listContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT.id,
      CONTENT_COPY.PUBLISHED,
      'template_topic',
    );
  });

  it('leaves a topic page alone when its kind has no template yet', async () => {
    arrangeTemplates([], {});

    await expect(withKindTemplate(MOCK_CREATOR, MOCK_TOPIC)).resolves.toEqual(
      MOCK_TOPIC,
    );
  });

  describe('an added page', () => {
    beforeEach(arrangeTemplateWrites);

    it('gives an added page a new empty template named after it', async () => {
      const page = await withKindTemplate(MOCK_CREATOR, MOCK_PAGE);
      const template = savedTemplate();

      expect(template).toEqual({
        _id: expect.any(String),
        _type: PAGE_TEMPLATE_TYPE,
        [TITLE_FIELD]: tName('named', { title: MOCK_PAGE_TITLE }),
      });
      expect(page).toEqual({
        ...MOCK_PAGE,
        [TEMPLATE_FIELD]: reference(template!._id),
      });
      expect(listContentDocuments).not.toHaveBeenCalled();
    });

    it('publishes the new template so the page can publish', async () => {
      await withKindTemplate(MOCK_CREATOR, MOCK_PAGE);
      const templateId = savedTemplate()!._id;

      expect(publishContentDocument).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        templateId,
        MOCK_REVISION,
        MOCK_CREATOR.userId,
      );
      expect(recordContentPublished).toHaveBeenCalledOnce();
    });

    it('reports the new template to its creator', async () => {
      const onPageTemplateCreated = vi.fn();

      await withKindTemplate(
        { ...MOCK_CREATOR, onPageTemplateCreated },
        MOCK_PAGE,
      );

      expect(onPageTemplateCreated).toHaveBeenCalledExactlyOnceWith(
        savedTemplate()!._id,
      );
    });

    it('names an untitled page’s template as a new page’s', async () => {
      await withKindTemplate(MOCK_CREATOR, {
        _id: mockPageId(),
        _type: ADDED_PAGE_TYPE,
      });

      expect(savedTemplate()?.[TITLE_FIELD]).toBe(tName('untitled'));
    });
  });

  it('refuses the page when its template cannot be published', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(
      okResult({ revision: MOCK_REVISION, updatedAt: MOCK_SAVED_AT }),
    );
    publishContentDocument.mockResolvedValueOnce({
      ok: false,
      error: undefined,
    });

    await expect(withKindTemplate(MOCK_CREATOR, MOCK_PAGE)).rejects.toThrow();
    expect(recordContentPublished).not.toHaveBeenCalled();
  });

  it('skips the lookup for a type without a template field', async () => {
    const link = mockLinkDocument();

    await expect(withKindTemplate(MOCK_CREATOR, link)).resolves.toBe(link);
    expect(listContentDocuments).not.toHaveBeenCalled();
  });
});
