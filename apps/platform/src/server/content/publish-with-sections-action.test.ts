import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { recordedAuditEvents } from '@platform/testing/audit-events/recorded-audit-event';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_STORED_AT,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_SECOND_PAGE_TITLE } from '@platform/testing/content-editor/guide-builder-fixtures';
import { mockContentDocumentTranslation } from '@platform/testing/content-editor/guide-fixtures';
import {
  MOCK_CREATED_REDIRECT,
  MOCK_MOVED_LANDING,
  MOCK_MOVED_PLACEMENT,
  expectMovedLandingRedirectWrites,
} from '@platform/testing/content-editor/landing-redirect-fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_LANDING_TEMPLATE_TYPE,
  MOCK_PAGE_TITLE,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentProblem,
  mockLookupProblem,
} from '@platform/testing/content-editor/problem-fixtures';
import {
  arrangePublishSetQueries,
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_MEMBER,
  MOCK_SECTION_PAGE,
  MOCK_SECTION_POST,
  MOCK_SECTION_REVISION,
  MOCK_SECTION_TEMPLATE,
  mockPublishSetInput,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { mockSectionSharedChangeRefusal } from '@platform/testing/content-editor/section-shared-change-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  mockArchivedMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  AUDIT_ACTION,
  LOCALE_ISO_CODES,
} from '@shinefold/config';
import {
  MODULES_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
  validateContentDocument,
} from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { lookupProblems } from './publish-checks/lookup-problems';
import { publishWithSectionsAction } from './publish-with-sections-action';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/audit/record-audit-event');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('./publish-checks/lookup-problems');
vi.mock('@platform/utils/content-permissions/content-permissions');
vi.mock('@shinefold/config/content-model');
vi.mock('@shinefold/db');

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_OTHER_PAGE = mockPageListRow();
const MOCK_TRANSLATION_ID = mockContentDocumentTranslation().id;
const MOCK_TEMPLATE_ID = mockPageId();
const tName = makeEnTranslator('templateList.pageTemplateName');

const { publishContentDocuments } = vi.mocked(queries.contentDocuments);

const publish = (
  isEverywhere = false,
  section: TEditableContentSection = CONTENT_SECTION.PAGES,
) =>
  publishWithSectionsAction(
    MOCK_TENANT_ID,
    section,
    MOCK_CONTENT_DOCUMENT_ID,
    mockPublishSetInput({ isEverywhere }),
  );

const MOCK_OTHER_TEMPLATE_ID = mockPageId();

const usedOn = (...pages: ReturnType<typeof mockPageListRow>[]) => ({
  [MOCK_SECTION_ID]: {
    referrers: [],
    templatePages: pages.map((page) => ({
      ...page,
      templateId: MOCK_OTHER_TEMPLATE_ID,
    })),
  },
});

const arrangePageWithTemplate = () =>
  vi
    .mocked(queries.contentDocuments.getContentDocument)
    .mockResolvedValueOnce(
      mockStoredContentDocument({
        document: {
          ...MOCK_SECTION_PAGE,
          [MODULES_FIELD]: [],
          [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
        },
      }),
    )
    .mockResolvedValueOnce(
      mockStoredContentDocument({
        document: { ...MOCK_SECTION_TEMPLATE, _id: MOCK_TEMPLATE_ID },
      }),
    );

describe(publishWithSectionsAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    vi.mocked(lookupProblems).mockResolvedValue([]);
    vi.mocked(canTakeContentAction).mockReturnValue(true);
    arrangePublishSetQueries();
  });

  it('publishes the page and its changed section at the revisions the editor read', async () => {
    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_CONTENT_REVISION + 1,
      published: [
        { id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION + 1 },
        { id: MOCK_SECTION_ID, revision: MOCK_SECTION_REVISION + 1 },
      ],
      problems: [],
    });
    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [
        { id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION },
        { id: MOCK_SECTION_ID, revision: MOCK_SECTION_REVISION },
      ],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('publishes a moved landing page with its redirect and counts it', async () => {
    arrangePublishSetQueries({
      root: MOCK_MOVED_LANDING,
      write: {
        placement: MOCK_MOVED_PLACEMENT,
        writtenRedirects: [MOCK_CREATED_REDIRECT],
      },
    });

    await publish();

    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      expectMovedLandingRedirectWrites(),
    );
    expect(
      recordedAuditEvents(vi.mocked(recordAuditEvent)).map(({ details }) => [
        details?.['documentId'],
        details?.['redirectsCreated'],
      ]),
    ).toEqual([[MOCK_CONTENT_DOCUMENT_ID, 1]]);
  });

  it('publishes a template with its changed section from the Templates section', async () => {
    arrangePublishSetQueries({ root: MOCK_SECTION_TEMPLATE });

    await expect(
      publish(false, CONTENT_SECTION.TEMPLATES),
    ).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
      published: [{ id: MOCK_CONTENT_DOCUMENT_ID }, { id: MOCK_SECTION_ID }],
    });
  });

  it('tells the site and records a published event once for each document', async () => {
    await publish();

    expect(revalidateContent).toHaveBeenCalledTimes(2);
    expect(
      recordedAuditEvents(vi.mocked(recordAuditEvent)).map(
        ({ action, details }) => [action, details?.['documentId']],
      ),
    ).toEqual([
      [AUDIT_ACTION.CONTENT_PUBLISHED, MOCK_CONTENT_DOCUMENT_ID],
      [AUDIT_ACTION.CONTENT_PUBLISHED, MOCK_SECTION_ID],
    ]);
  });

  it('publishes a post and its changed section together', async () => {
    arrangePublishSetQueries({ root: MOCK_SECTION_POST });

    await expect(publish(false, CONTENT_SECTION.POSTS)).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
      published: [{ id: MOCK_CONTENT_DOCUMENT_ID }, { id: MOCK_SECTION_ID }],
    });
  });

  it('refuses a page published from the Posts section', async () => {
    await expect(publish(false, CONTENT_SECTION.POSTS)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND,
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('publishes only the section when the page itself has no draft', async () => {
    arrangePublishSetQueries({ hasPageDraft: false });

    await expect(publish()).resolves.toMatchObject({
      revision: MOCK_CONTENT_REVISION,
      published: [{ id: MOCK_SECTION_ID }],
    });
  });

  it('leaves out a section without a draft', async () => {
    arrangePublishSetQueries({ hasSectionDraft: false });

    await publish();

    expect(publishContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('refuses a section failing a lookup rule, at its field', async () => {
    const takenAddress = mockLookupProblem([TITLE_FIELD]);
    vi.mocked(lookupProblems).mockImplementation(async (_, __, document) =>
      document === MOCK_SECTION_DOCUMENT ? [takenAddress] : [],
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      problems: [
        {
          ...takenAddress,
          path: [
            MODULES_FIELD,
            { _key: MOCK_SECTION_MEMBER._key },
            TITLE_FIELD,
          ],
        },
      ],
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('names the section in the path of each of its problems', async () => {
    const missingTitle = mockContentProblem([TITLE_FIELD]);
    vi.mocked(validateContentDocument).mockImplementation((document) =>
      document === MOCK_SECTION_DOCUMENT ? [missingTitle] : [],
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      problems: [
        {
          ...missingTitle,
          path: [
            MODULES_FIELD,
            { _key: MOCK_SECTION_MEMBER._key },
            TITLE_FIELD,
          ],
        },
      ],
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  describe('when a changed section is live on another page', () => {
    beforeEach(() => {
      arrangePublishSetQueries({ uses: usedOn(MOCK_OTHER_PAGE) });
    });

    it('returns the other pages it is live on, and publishes nothing', async () => {
      await expect(publish()).resolves.toEqual(
        mockSectionSharedChangeRefusal(MOCK_OTHER_PAGE),
      );
      expect(publishContentDocuments).not.toHaveBeenCalled();
    });

    it('publishes everywhere when told to', async () => {
      await expect(publish(true)).resolves.toMatchObject({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
    });
  });

  it('does not count this page, its translations or a template as other pages', async () => {
    arrangePublishSetQueries({
      uses: usedOn(
        mockPageListRow({ id: MOCK_CONTENT_DOCUMENT_ID }),
        mockPageListRow({ id: MOCK_TRANSLATION_ID }),
        mockPageListRow({ type: MOCK_LANDING_TEMPLATE_TYPE }),
      ),
    });
    vi.mocked(
      queries.contentDocuments.listContentDocumentTranslations,
    ).mockResolvedValue([
      mockContentDocumentTranslation({ id: MOCK_TRANSLATION_ID }),
    ]);

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  it('gathers the page’s template and the template’s sections', async () => {
    arrangePageWithTemplate();

    await publish();

    expect(queries.contentDocuments.getContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [MOCK_TEMPLATE_ID, MOCK_SECTION_ID],
      expect.anything(),
    );
  });

  it('publishes the page without a template the viewer may not publish', async () => {
    vi.mocked(canTakeContentAction).mockImplementation(
      (_viewer, type) => type !== MOCK_SECTION_TEMPLATE._type,
    );
    arrangePageWithTemplate();

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(queries.contentDocuments.getContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [],
      expect.anything(),
    );
  });

  describe('when an editor publishes a titled page whose own template keeps its generated name', () => {
    const page = {
      ...MOCK_SECTION_PAGE,
      [MODULES_FIELD]: [],
      [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
    };
    const contentDocuments = vi.mocked(queries.contentDocuments);
    const storedTemplate = (pageTitle?: string) =>
      mockStoredContentDocument({
        document: {
          ...MOCK_SECTION_TEMPLATE,
          _id: MOCK_TEMPLATE_ID,
          [TITLE_FIELD]: pageTitle
            ? tName('named', { title: pageTitle })
            : tName('untitled'),
        },
      });
    const arrangeTemplate = (pageTitle?: string) => {
      contentDocuments.getContentDocument.mockImplementation(
        async (_tenantId, id) =>
          id === MOCK_TEMPLATE_ID
            ? storedTemplate(pageTitle)
            : mockStoredContentDocument({ document: page }),
      );
      contentDocuments.getContentDocumentDraft.mockResolvedValue(
        storedTemplate(pageTitle),
      );
    };
    const arrangePublishedCopy = (templateId: string) => {
      contentDocuments.publishContentDocuments.mockResolvedValue(
        okResult({
          documents: [
            {
              id: MOCK_CONTENT_DOCUMENT_ID,
              revision: MOCK_CONTENT_REVISION + 1,
              before: {
                ...page,
                [TITLE_FIELD]: MOCK_SECOND_PAGE_TITLE,
                [TEMPLATE_FIELD]: mockReference(templateId),
              },
              after: page,
            },
          ],
          redirects: [],
        }),
      );
      arrangeTemplate(MOCK_SECOND_PAGE_TITLE);
    };
    const renamedTemplate = expect.objectContaining({
      _id: MOCK_TEMPLATE_ID,
      [TITLE_FIELD]: tName('named', { title: MOCK_PAGE_TITLE }),
    });

    beforeEach(() => {
      vi.mocked(canTakeContentAction).mockImplementation(
        (_viewer, type) => type !== MOCK_SECTION_TEMPLATE._type,
      );
      arrangePublishSetQueries({ root: page });
      arrangeTemplate();
      contentDocuments.countTemplatePages.mockResolvedValue({
        [MOCK_TEMPLATE_ID]: 1,
      });
      contentDocuments.replaceContentDocumentAtRevision.mockResolvedValue(true);
      contentDocuments.saveContentDocumentDraft.mockResolvedValue(
        okResult({ revision: MOCK_CONTENT_REVISION + 1 }),
      );
      vi.mocked(queries.tenants.getTenantLocales).mockResolvedValue({
        defaultLocale: LOCALE_ISO_CODES.EN,
        additionalLocales: [],
        plan: MOCK_TENANT.plan,
      });
    });

    const expectRenamed = () => {
      expect(
        contentDocuments.saveContentDocumentDraft,
      ).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        renamedTemplate,
        MOCK_CONTENT_REVISION,
        MOCK_CONTEXT.membership.userId,
      );
      expect(
        contentDocuments.replaceContentDocumentAtRevision,
      ).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        renamedTemplate,
        MOCK_CONTENT_REVISION + 1,
      );
    };
    const expectNotRenamed = () => {
      expect(
        contentDocuments.replaceContentDocumentAtRevision,
      ).not.toHaveBeenCalled();
      expect(contentDocuments.saveContentDocumentDraft).not.toHaveBeenCalled();
    };

    it('names the template from the page’s title on its first publish', async () => {
      await publish();

      expectRenamed();
    });

    it('renames the template the page’s published copy already uses', async () => {
      arrangePublishedCopy(MOCK_TEMPLATE_ID);

      await publish();

      expectRenamed();
    });

    it('leaves a template the page’s published copy does not use', async () => {
      arrangePublishedCopy(MOCK_OTHER_TEMPLATE_ID);

      await publish();

      expectNotRenamed();
    });

    it('still reports the publish when renaming the template fails', async () => {
      vi.mocked(queries.tenants.getTenantLocales).mockRejectedValue(
        new Error(),
      );

      await expect(publish()).resolves.toMatchObject({
        outcome: ACTION_OUTCOME.SUCCESS,
      });
      expectNotRenamed();
    });

    it('leaves the name of a template another page also uses', async () => {
      contentDocuments.countTemplatePages.mockResolvedValue({
        [MOCK_TEMPLATE_ID]: 2,
      });

      await publish();

      expectNotRenamed();
    });
  });

  it('lists the other pages using the page’s template before publishing it', async () => {
    const template = {
      _id: MOCK_TEMPLATE_ID,
      _type: MOCK_LANDING_TEMPLATE_TYPE,
    };
    const contentDocuments = vi.mocked(queries.contentDocuments);
    contentDocuments.getContentDocument
      .mockResolvedValueOnce(
        mockStoredContentDocument({
          document: {
            ...MOCK_SECTION_PAGE,
            [MODULES_FIELD]: [],
            [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
          },
        }),
      )
      .mockResolvedValueOnce(mockStoredContentDocument({ document: template }));
    contentDocuments.getContentDocuments.mockResolvedValue([
      mockStoredContentDocument({ document: template }),
    ]);
    contentDocuments.listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ type: MOCK_SECTION_PAGE._type }),
      mockContentListRow({
        id: MOCK_TEMPLATE_ID,
        type: MOCK_LANDING_TEMPLATE_TYPE,
      }),
    ]);
    contentDocuments.listContentDocumentUses.mockResolvedValue({
      [MOCK_TEMPLATE_ID]: { referrers: [MOCK_OTHER_PAGE], templatePages: [] },
    });

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
      sharedChanges: [
        {
          id: MOCK_TEMPLATE_ID,
          pages: [
            {
              id: MOCK_OTHER_PAGE.id,
              type: MOCK_OTHER_PAGE.type,
              title: MOCK_OTHER_PAGE.title,
            },
          ],
        },
      ],
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('gathers a post’s own sections and never a template’s', async () => {
    arrangePublishSetQueries({
      root: {
        ...MOCK_SECTION_POST,
        [TEMPLATE_FIELD]: mockReference(MOCK_TEMPLATE_ID),
      },
    });

    await publish(false, CONTENT_SECTION.POSTS);

    expect(queries.contentDocuments.getContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [MOCK_SECTION_ID],
      expect.anything(),
    );
  });

  it('names the document that changed elsewhere', async () => {
    publishContentDocuments.mockResolvedValueOnce(
      errorResult([
        {
          id: MOCK_SECTION_ID,
          reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
          lastSave: {
            revision: MOCK_SECTION_REVISION + 1,
            updatedAt: MOCK_STORED_AT,
            updatedByName: undefined,
          },
        },
      ]),
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_SECTION_REVISION + 1,
        savedAt: MOCK_STORED_AT.getTime(),
        documentId: MOCK_SECTION_ID,
      },
    });
  });

  it('refuses, writing nothing, when the viewer may not publish a section', async () => {
    vi.mocked(canTakeContentAction).mockImplementation(
      (_viewer, type) => type !== MOCK_SECTION_DOCUMENT._type,
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.OWNER_ONLY,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REFUSED,
      expect.objectContaining({ reason: CONTENT_PUBLISH_REFUSAL.OWNER_ONLY }),
    );
    expect(publishContentDocuments).not.toHaveBeenCalled();
    expect(recordAuditEvent).not.toHaveBeenCalled();
  });

  it('leaves a section that changed elsewhere to the write to refuse', async () => {
    vi.mocked(validateContentDocument).mockReturnValue([
      mockContentProblem([TITLE_FIELD]),
    ]);
    vi.mocked(validateContentDocument).mockReturnValueOnce([]);

    await publishWithSectionsAction(
      MOCK_TENANT_ID,
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
      mockPublishSetInput({
        memberRevisions: { [MOCK_SECTION_ID]: MOCK_SECTION_REVISION + 1 },
      }),
    );

    expect(publishContentDocuments).toHaveBeenCalledOnce();
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockArchivedMembershipContext(),
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.ARCHIVED,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REFUSED,
      expect.objectContaining({ reason: CONTENT_PUBLISH_REFUSAL.ARCHIVED }),
    );
  });

  it('refuses when the page is gone', async () => {
    vi.mocked(
      queries.contentDocuments.getContentDocument,
    ).mockResolvedValueOnce(undefined);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND,
    });
  });
});
