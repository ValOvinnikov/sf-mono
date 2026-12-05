import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { GUIDE_PUBLISH_HOLD } from '@platform/constants/guide';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadPageFamily } from '@platform/server/content-editor/load-page-family';
import {
  MOCK_CONTENT_REVISION,
  MOCK_STORED_AT,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_REDIRECT_WRITES } from '@platform/testing/content-editor/landing-redirect-fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  mockLandingPageDocument,
  mockModuleMember,
  MOCK_CTA_MODULE_TYPE,
  mockCtaModuleDocument,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  mockArchivedMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { ACTION_OUTCOME, AUDIT_ACTION } from '@shinefold/config';
import {
  TITLE_FIELD,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { planLandingRedirectWrites } from './landing-redirects/plan-landing-redirect-writes';
import { lookupProblems } from './publish-checks/lookup-problems';
import { publishGuideAction } from './publish-guide-action';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/audit/record-audit-event');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/server/content-editor/load-page-family');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('./publish-checks/lookup-problems');
vi.mock('./landing-redirects/plan-landing-redirect-writes');
vi.mock('@platform/utils/content-permissions/content-permissions');
vi.mock('@shinefold/config/content-model');
vi.mock('@shinefold/db');

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_SECTION_ID = mockPageId();
const MOCK_SECTION_REVISION = MOCK_CONTENT_REVISION + 3;
const MOCK_SECTION = mockCtaModuleDocument({ _id: MOCK_SECTION_ID });

const MOCK_TOP = mockLandingPageDocument({ _id: mockPageId() });
const MOCK_CHAPTER = mockLandingPageDocument({ _id: mockPageId() });
const MOCK_PAGE = mockLandingPageDocument({
  _id: mockPageId(),
  modules: [mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_SECTION_ID)],
});

const MOCK_GUIDE = mockPageTreeRow({
  id: MOCK_TOP._id,
  isGuide: true,
  status: CONTENT_DOCUMENT_STATUS.CHANGED,
  children: [
    mockPageTreeRow({
      id: MOCK_CHAPTER._id,
      children: [
        mockPageTreeRow({
          id: MOCK_PAGE._id,
          status: CONTENT_DOCUMENT_STATUS.DRAFT,
        }),
      ],
    }),
  ],
});

const MOCK_STORED_DOCUMENTS: Record<
  string,
  ReturnType<typeof mockStoredContentDocument>
> = {
  [MOCK_TOP._id]: mockStoredContentDocument({ document: MOCK_TOP }),
  [MOCK_PAGE._id]: mockStoredContentDocument({ document: MOCK_PAGE }),
  [MOCK_SECTION_ID]: mockStoredContentDocument({
    document: MOCK_SECTION,
    revision: MOCK_SECTION_REVISION,
  }),
};

const contentDocuments = vi.mocked(queries.contentDocuments);

const failValidationOf = (failing: TContentDocument) =>
  vi
    .mocked(validateContentDocument)
    .mockImplementation((document) =>
      document._id === failing._id
        ? [mockContentProblem([TITLE_FIELD]), mockContentProblem([TITLE_FIELD])]
        : [],
    );

const MOCK_REVISIONS = {
  [MOCK_TOP._id]: MOCK_CONTENT_REVISION,
  [MOCK_PAGE._id]: MOCK_CONTENT_REVISION,
};

const publish = (revisions: Record<string, number> = MOCK_REVISIONS) =>
  publishGuideAction(MOCK_TENANT_ID, MOCK_TOP._id, { revisions });

describe(publishGuideAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(loadPageFamily).mockResolvedValue(MOCK_GUIDE);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    vi.mocked(lookupProblems).mockResolvedValue([]);
    vi.mocked(canTakeContentAction).mockReturnValue(true);
    contentDocuments.getContentDocuments.mockImplementation(
      async (_tenantId, ids) =>
        ids.flatMap((id) => MOCK_STORED_DOCUMENTS[id] ?? []),
    );
    contentDocuments.listContentDocumentUses.mockResolvedValue({});
    contentDocuments.listContentDocumentTranslations.mockResolvedValue([]);
    contentDocuments.listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ id: MOCK_TOP._id, type: MOCK_TOP._type }),
      mockContentListRow({ id: MOCK_PAGE._id, type: MOCK_PAGE._type }),
      mockContentListRow({ id: MOCK_SECTION_ID, type: MOCK_CTA_MODULE_TYPE }),
    ]);
    contentDocuments.publishContentDocuments.mockImplementation(
      async (_tenantId, listed) =>
        okResult({
          documents: listed.map(({ id, revision }) => ({
            id,
            revision: revision + 1,
            before: undefined,
            after: MOCK_STORED_DOCUMENTS[id]?.document ?? MOCK_TOP,
          })),
          redirects: [],
        }),
    );
  });

  it('publishes every changed page and its changed sections in one write', async () => {
    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: 2,
      unpublished: [],
    });
    expect(
      contentDocuments.publishContentDocuments,
    ).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [
        { id: MOCK_TOP._id, revision: MOCK_CONTENT_REVISION },
        { id: MOCK_PAGE._id, revision: MOCK_CONTENT_REVISION },
        { id: MOCK_SECTION_ID, revision: MOCK_SECTION_REVISION },
      ],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('tells the site and records a published event once for each document', async () => {
    await publish();

    expect(revalidateContent).toHaveBeenCalledTimes(3);
    expect(recordAuditEvent).toHaveBeenCalledTimes(3);
    expect(recordAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: AUDIT_ACTION.CONTENT_PUBLISHED }),
    );
  });

  it('leaves a page with problems as a draft and publishes the others', async () => {
    failValidationOf(MOCK_PAGE);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: 1,
      unpublished: [
        { id: MOCK_PAGE._id, hold: GUIDE_PUBLISH_HOLD.PROBLEMS, count: 2 },
      ],
    });
    expect(contentDocuments.publishContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_TOP._id, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('holds back a page whose section other pages use, publishing the rest', async () => {
    contentDocuments.listContentDocumentUses.mockResolvedValue({
      [MOCK_SECTION_ID]: {
        referrers: [mockPageListRow(), mockPageListRow()],
        templatePages: [],
      },
    });

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: 1,
      unpublished: [
        {
          id: MOCK_PAGE._id,
          hold: GUIDE_PUBLISH_HOLD.SHARED_CHANGES,
          count: 2,
        },
      ],
    });
    expect(contentDocuments.publishContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_TOP._id, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('publishes only the pages the editor counted', async () => {
    await publish({ [MOCK_TOP._id]: MOCK_CONTENT_REVISION });

    expect(contentDocuments.publishContentDocuments).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_TOP._id, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('writes nothing when a page moved past the revision the editor saw', async () => {
    await expect(
      publish({
        ...MOCK_REVISIONS,
        [MOCK_PAGE._id]: MOCK_CONTENT_REVISION - 1,
      }),
    ).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
      values: { documentId: MOCK_PAGE._id },
    });
    expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
    expect(recordAuditEvent).not.toHaveBeenCalled();
  });

  it('counts a problem in a section against its page', async () => {
    failValidationOf(MOCK_SECTION);

    await expect(publish()).resolves.toMatchObject({
      unpublished: [
        { id: MOCK_PAGE._id, hold: GUIDE_PUBLISH_HOLD.PROBLEMS, count: 2 },
      ],
    });
  });

  it('writes nothing when every changed page has a problem', async () => {
    vi.mocked(validateContentDocument).mockReturnValue([
      mockContentProblem([TITLE_FIELD]),
    ]);

    await expect(publish()).resolves.toMatchObject({ publishedCount: 0 });
    expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses an archived site without publishing', async () => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockArchivedMembershipContext(),
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.ARCHIVED,
    });
    expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses a page that is not a page you added', async () => {
    vi.mocked(loadPageFamily).mockResolvedValue(undefined);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND,
    });
  });

  it('refuses a guide with no changed page', async () => {
    vi.mocked(loadPageFamily).mockResolvedValue(
      mockPageTreeRow({ id: MOCK_TOP._id, isGuide: true }),
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH,
    });
  });

  it('refuses a viewer who may not publish one of the documents', async () => {
    vi.mocked(canTakeContentAction).mockImplementation(
      (_viewer, type) => type !== MOCK_CTA_MODULE_TYPE,
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.OWNER_ONLY,
    });
    expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses as changed elsewhere when a revision moved before the write', async () => {
    contentDocuments.publishContentDocuments.mockResolvedValue(
      errorResult([
        {
          id: MOCK_PAGE._id,
          reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
          lastSave: {
            revision: MOCK_CONTENT_REVISION + 1,
            updatedAt: MOCK_STORED_AT,
            updatedByName: undefined,
          },
        },
      ]),
    );

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
    });
  });

  it('writes nothing when a publish check cannot run', async () => {
    vi.mocked(lookupProblems).mockRejectedValue(new Error());

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
      hasCheckFailed: true,
    });
    expect(contentDocuments.publishContentDocuments).not.toHaveBeenCalled();
  });

  describe('with redirects planned for its pages', () => {
    beforeEach(() => {
      vi.mocked(planLandingRedirectWrites).mockResolvedValue(
        MOCK_REDIRECT_WRITES,
      );
    });

    it('plans them from the pages it publishes and writes them together', async () => {
      await publish();

      expect(planLandingRedirectWrites).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        [MOCK_TOP, MOCK_PAGE, MOCK_SECTION],
      );
      expect(contentDocuments.publishContentDocuments).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        expect.any(Array),
        MOCK_CONTEXT.membership.userId,
        MOCK_REDIRECT_WRITES,
      );
    });

    it('says the pages were not published when the redirect write fails', async () => {
      contentDocuments.publishContentDocuments.mockRejectedValue(new Error());

      await expect(publish()).resolves.toEqual({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
        hasRedirectFailed: true,
      });
      expect(recordAuditEvent).not.toHaveBeenCalled();
    });
  });

  it('answers a server error when loading the guide throws', async () => {
    vi.mocked(loadPageFamily).mockRejectedValue(new Error());

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
  });
});
