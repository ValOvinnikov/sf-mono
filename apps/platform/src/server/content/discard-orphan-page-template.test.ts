import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { MODULES_FIELD, TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

import { discardOrphanPageTemplate } from './discard-orphan-page-template';

vi.mock('@shinefold/db');

const MOCK_USER_ID = mockPageId();
const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_PAGE = mockLandingPageDocument({
  [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
});
const MOCK_EMPTY_TEMPLATE: TContentDocument = {
  _id: MOCK_TEMPLATE_ID,
  _type: MOCK_LANDING_TEMPLATE_TYPE,
};

const contentDocuments = vi.mocked(queries.contentDocuments);

const arrangeTemplate = (template = MOCK_EMPTY_TEMPLATE, pageCount = 0) => {
  contentDocuments.getContentDocument.mockResolvedValue(
    mockStoredContentDocument({ document: template }),
  );
  contentDocuments.countTemplatePages.mockResolvedValue({
    [MOCK_TEMPLATE_ID]: pageCount,
  });
  contentDocuments.moveContentDocumentToTrash.mockResolvedValue(
    okResult({ type: MOCK_LANDING_TEMPLATE_TYPE, published: undefined }),
  );
};

const discard = (page = MOCK_PAGE) =>
  discardOrphanPageTemplate(MOCK_TENANT_ID, MOCK_USER_ID, page);

describe(discardOrphanPageTemplate, () => {
  describe('with an empty template no page uses', () => {
    beforeEach(() => {
      arrangeTemplate();
    });

    it('trashes and deletes the empty template no page uses', async () => {
      await discard();

      expect(contentDocuments.moveContentDocumentToTrash).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_TEMPLATE_ID,
        MOCK_USER_ID,
      );
      expect(
        contentDocuments.deleteContentDocumentForever,
      ).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, MOCK_TEMPLATE_ID);
    });

    it('leaves the templates of other kinds of page alone', async () => {
      await discard({ ...MOCK_PAGE, _type: MOCK_LANDING_TEMPLATE_TYPE });

      expect(contentDocuments.getContentDocument).not.toHaveBeenCalled();
    });
  });

  it('keeps a template another page uses', async () => {
    arrangeTemplate(MOCK_EMPTY_TEMPLATE, 1);

    await discard();

    expect(contentDocuments.moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('keeps a template with sections', async () => {
    arrangeTemplate({
      ...MOCK_EMPTY_TEMPLATE,
      [MODULES_FIELD]: [mockModuleMember(MOCK_CTA_MODULE_TYPE)],
    });

    await discard();

    expect(contentDocuments.moveContentDocumentToTrash).not.toHaveBeenCalled();
  });
});
