import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { MOCK_SIGN_IN_USER_ID } from '@platform/testing/auth/fixtures';
import {
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_SECOND_PAGE_TITLE } from '@platform/testing/content-editor/guide-builder-fixtures';
import {
  MOCK_PAGE_TITLE,
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { LOCALE_ISO_CODES, TENANT_PLAN } from '@shinefold/config/constants';
import { TEMPLATE_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { followPageTitlesOnPublish } from './follow-page-titles-on-publish';

vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db');

const tName = makeEnTranslator('templateList.pageTemplateName');
const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_PAGE = mockLandingPageDocument({
  [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
});
const MOCK_TEMPLATE = mockStoredContentDocument({
  document: {
    _id: MOCK_TEMPLATE_ID,
    _type: PAGE_TEMPLATE_TYPE,
    [TITLE_FIELD]: tName('untitled'),
  },
});
const MOCK_RENAMED = expect.objectContaining({
  [TITLE_FIELD]: tName('named', { title: MOCK_PAGE_TITLE }),
});

const contentDocuments = vi.mocked(queries.contentDocuments);

const follow = (after = MOCK_PAGE) =>
  followPageTitlesOnPublish(MOCK_TENANT_ID, MOCK_SIGN_IN_USER_ID, [
    { before: undefined, after },
  ]);

describe(followPageTitlesOnPublish, () => {
  beforeEach(() => {
    vi.mocked(queries.tenants.getTenantLocales).mockResolvedValue({
      defaultLocale: LOCALE_ISO_CODES.EN,
      additionalLocales: [],
      plan: TENANT_PLAN.FREE,
    });
    contentDocuments.getContentDocument.mockResolvedValue(MOCK_TEMPLATE);
    contentDocuments.getContentDocumentDraft.mockResolvedValue(undefined);
    contentDocuments.countTemplatePages.mockResolvedValue({
      [MOCK_TEMPLATE_ID]: 1,
    });
    contentDocuments.replaceContentDocumentAtRevision.mockResolvedValue(true);
  });

  it('renames only the published copy of a template with no draft', async () => {
    await follow();

    expect(
      contentDocuments.replaceContentDocumentAtRevision,
    ).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_RENAMED,
      MOCK_TEMPLATE.revision,
    );
    expect(contentDocuments.saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('leaves a template an owner renamed', async () => {
    contentDocuments.getContentDocument.mockResolvedValue(
      mockStoredContentDocument({
        document: {
          ...MOCK_TEMPLATE.document,
          [TITLE_FIELD]: MOCK_SECOND_PAGE_TITLE,
        },
      }),
    );

    await follow();

    expect(
      contentDocuments.replaceContentDocumentAtRevision,
    ).not.toHaveBeenCalled();
  });

  it('logs a rename that the published copy refuses', async () => {
    contentDocuments.replaceContentDocumentAtRevision.mockResolvedValue(false);

    await follow();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_DOCUMENT_LOG.TEMPLATE_RENAME_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_TEMPLATE_ID,
      }),
    );
  });

  it('reads no locales when no added page was published', async () => {
    await follow(mockPostDocument());

    expect(queries.tenants.getTenantLocales).not.toHaveBeenCalled();
  });
});
