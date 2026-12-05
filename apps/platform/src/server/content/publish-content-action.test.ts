import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  MOCK_STORED_AT,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CREATED_REDIRECT,
  MOCK_MOVED_LANDING,
  MOCK_MOVED_PLACEMENT,
  MOCK_NEW_LANDING_PATH,
  MOCK_OLD_LANDING_PATH,
  MOCK_PUBLISHED_LANDING,
} from '@platform/testing/content-editor/landing-redirect-fixtures';
import {
  mockContentProblem,
  mockLookupProblem,
} from '@platform/testing/content-editor/problem-fixtures';
import {
  mockAutomaticRedirectDocument,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import {
  mockArchivedMembershipContext,
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  RULE_LEVEL,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';
import {
  SLUG_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { lookupProblems } from './publish-checks/lookup-problems';
import { publishContentAction } from './publish-content-action';
import { recordContentPublished } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/env/env');
vi.mock('./record-content-audit-event');
vi.mock('./revalidate-content');
vi.mock('./publish-checks/lookup-problems');
vi.mock('./stored-automatic-redirect');
vi.mock('@shinefold/config/content-model');
vi.mock('@shinefold/db');

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_DRAFT = mockLinkDocument();
const MOCK_PUBLISHED_BEFORE = mockLinkDocument({ title: MOCK_PERSON_NAME });
const publishFaker = createMockFaker(8416);
const MOCK_MISSING_TITLE = mockContentProblem([TITLE_FIELD]);
const MOCK_TAKEN_ADDRESS = mockLookupProblem([SLUG_FIELD]);
const MOCK_TEMPLATE_WARNING = mockLookupProblem(
  [TEMPLATE_FIELD],
  RULE_LEVEL.WARNING,
);

const { getContentDocument, getContentDocumentDraft, publishContentDocuments } =
  vi.mocked(queries.contentDocuments);

const publish = (section: TEditableContentSection = CONTENT_SECTION.LINKS) =>
  publishContentAction(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID, {
    revision: MOCK_CONTENT_REVISION,
  });

const publishedDocument = (before: TMaybeUndefined<TContentDocument>) =>
  okResult({
    documents: [
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        revision: MOCK_NEXT_CONTENT_REVISION,
        before,
        after: MOCK_DRAFT,
      },
    ],
    redirects: [],
  });

const MOCK_LAST_SAVE = {
  revision: MOCK_NEXT_CONTENT_REVISION,
  updatedAt: MOCK_STORED_AT,
  updatedByName: MOCK_PERSON_NAME,
};

const revisionMoved = () =>
  errorResult([
    {
      id: MOCK_CONTENT_DOCUMENT_ID,
      reason: CONTENT_WRITE_REFUSAL.REVISION_MOVED,
      lastSave: MOCK_LAST_SAVE,
    },
  ]);

describe(publishContentAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    vi.mocked(lookupProblems).mockResolvedValue([]);
    getContentDocument.mockResolvedValue(mockStoredContentDocument());
    getContentDocumentDraft.mockResolvedValue(mockStoredContentDocument());
    publishContentDocuments.mockResolvedValue(
      publishedDocument(MOCK_PUBLISHED_BEFORE),
    );
  });

  it('publishes the draft as the editor at the revision it read', async () => {
    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
      problems: [],
    });
    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION }],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
  });

  it('tells the site the published copy changed and records the publish', async () => {
    await publish();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      operation: SANITY_WEBHOOK_OPERATION.UPDATE,
      before: MOCK_PUBLISHED_BEFORE,
      after: MOCK_DRAFT,
    });
    expect(recordContentPublished).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      {
        rootId: MOCK_CONTENT_DOCUMENT_ID,
        documents: [
          {
            id: MOCK_CONTENT_DOCUMENT_ID,
            revision: MOCK_NEXT_CONTENT_REVISION,
            before: MOCK_PUBLISHED_BEFORE,
            after: MOCK_DRAFT,
          },
        ],
        redirects: [],
      },
    );
  });

  it('tells the site a document was published for the first time', async () => {
    publishContentDocuments.mockResolvedValueOnce(publishedDocument(undefined));

    await publish();

    expect(revalidateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        operation: SANITY_WEBHOOK_OPERATION.CREATE,
        before: null,
      }),
    );
  });

  it('lists the errors and publishes nothing when the draft is invalid', async () => {
    vi.mocked(validateContentDocument).mockReturnValueOnce([
      MOCK_MISSING_TITLE,
    ]);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      problems: [MOCK_MISSING_TITLE],
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses with the problem when a lookup rule fails, and publishes nothing', async () => {
    vi.mocked(lookupProblems).mockResolvedValueOnce([MOCK_TAKEN_ADDRESS]);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.INVALID,
      problems: [MOCK_TAKEN_ADDRESS],
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('publishes past a lookup warning and returns it', async () => {
    vi.mocked(lookupProblems).mockResolvedValueOnce([MOCK_TEMPLATE_WARNING]);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
      problems: [MOCK_TEMPLATE_WARNING],
    });
  });

  it('says there is nothing to publish when there is no draft', async () => {
    getContentDocumentDraft.mockResolvedValueOnce(undefined);

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH,
    });
    expect(validateContentDocument).not.toHaveBeenCalled();
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('says the document changed elsewhere when another publish cleared the draft', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
    getContentDocumentDraft.mockResolvedValueOnce(undefined);
    publishContentDocuments.mockResolvedValueOnce(revisionMoved());

    await expect(publish()).resolves.toEqual(
      expect.objectContaining({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
      }),
    );
  });

  it('validates the draft', async () => {
    const draft = mockLinkDocument({ title: publishFaker.lorem.words() });
    getContentDocumentDraft.mockResolvedValueOnce(
      mockStoredContentDocument({ document: draft }),
    );

    await publish();

    expect(validateContentDocument).toHaveBeenCalledWith(
      draft,
      expect.anything(),
    );
  });

  it('publishes a draft whose only problem is a warning', async () => {
    vi.mocked(validateContentDocument).mockReturnValueOnce([
      mockContentProblem(['title'], RULE_LEVEL.WARNING),
    ]);

    await expect(publish()).resolves.toEqual(
      expect.objectContaining({ outcome: ACTION_OUTCOME.SUCCESS }),
    );
  });

  it('refuses, and logs, a publish on an archived site', async () => {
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
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses a document outside the section', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({
        document: mockLinkDocument({ _type: publishFaker.lorem.word() }),
      }),
    );

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND,
    });
  });

  it('refuses, and logs, an editor publishing a redirect', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockRedirectDocument() }),
    );

    await expect(publish(CONTENT_SECTION.REDIRECTS)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.OWNER_ONLY,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REFUSED,
      expect.objectContaining({ reason: CONTENT_PUBLISH_REFUSAL.OWNER_ONLY }),
    );
    expect(isStoredAutomaticRedirect).not.toHaveBeenCalled();
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('refuses, and logs, publishing a redirect the site made', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockAutomaticRedirectDocument() }),
    );
    vi.mocked(isStoredAutomaticRedirect).mockResolvedValueOnce(true);

    await expect(publish(CONTENT_SECTION.REDIRECTS)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.READ_ONLY,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REFUSED,
      expect.objectContaining({ reason: CONTENT_PUBLISH_REFUSAL.READ_ONLY }),
    );
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });

  it('says who saved last when the revision has moved', async () => {
    publishContentDocuments.mockResolvedValueOnce(revisionMoved());

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_NEXT_CONTENT_REVISION,
        savedAt: MOCK_STORED_AT.getTime(),
        savedBy: MOCK_PERSON_NAME,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
      },
    });
  });

  it('refuses when there is no draft to publish', async () => {
    publishContentDocuments.mockResolvedValueOnce(errorResult([]));

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH,
    });
    expect(revalidateContent).not.toHaveBeenCalled();
    expect(recordContentPublished).not.toHaveBeenCalled();
  });

  it('logs a failed write and reports a server error', async () => {
    publishContentDocuments.mockRejectedValueOnce(new Error());

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_FAILED,
      expect.objectContaining({ documentId: MOCK_CONTENT_DOCUMENT_ID }),
    );
    expect(recordContentPublished).not.toHaveBeenCalled();
  });

  describe('for a landing page moved since it was published', () => {
    beforeEach(() => {
      const stored = mockStoredContentDocument({
        document: MOCK_MOVED_LANDING,
      });
      getContentDocument.mockResolvedValue(stored);
      getContentDocumentDraft.mockResolvedValue(stored);
      vi.mocked(queries.contentRules.readLandingPlacement).mockResolvedValue(
        MOCK_MOVED_PLACEMENT,
      );
      publishContentDocuments.mockResolvedValue(
        okResult({
          documents: [
            {
              id: MOCK_CONTENT_DOCUMENT_ID,
              revision: MOCK_NEXT_CONTENT_REVISION,
              before: MOCK_PUBLISHED_LANDING,
              after: MOCK_MOVED_LANDING,
            },
          ],
          redirects: [MOCK_CREATED_REDIRECT],
        }),
      );
    });

    it('publishes it with the redirect from its old address, records and revalidates both', async () => {
      await publish(CONTENT_SECTION.PAGES);

      expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        [{ id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION }],
        MOCK_CONTEXT.membership.userId,
        expect.objectContaining({
          create: [
            expect.objectContaining({
              source: MOCK_OLD_LANDING_PATH,
              destination: MOCK_NEW_LANDING_PATH,
            }),
          ],
        }),
      );
      expect(recordContentPublished).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        expect.objectContaining({ redirects: [MOCK_CREATED_REDIRECT] }),
      );
      expect(revalidateContent).toHaveBeenCalledWith({
        tenantId: MOCK_TENANT_ID,
        operation: SANITY_WEBHOOK_OPERATION.CREATE,
        before: null,
        after: MOCK_CREATED_REDIRECT.after,
      });
    });

    it('says the page was not published when the redirect write fails', async () => {
      publishContentDocuments.mockRejectedValueOnce(new Error());

      await expect(publish(CONTENT_SECTION.PAGES)).resolves.toEqual({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
        hasRedirectFailed: true,
      });
      expect(recordContentPublished).not.toHaveBeenCalled();
    });
  });
});
