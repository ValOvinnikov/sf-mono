import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { recordAuditEvent } from '@platform/server/audit/record-audit-event';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { recordedAuditEvents } from '@platform/testing/audit-events/recorded-audit-event';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_CTA_MODULE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentProblem,
  mockLookupProblem,
} from '@platform/testing/content-editor/problem-fixtures';
import {
  arrangePublishSetQueries,
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_MEMBER,
  MOCK_SECTION_REVISION,
  MOCK_SECTION_TITLE,
  mockPublishSetInput,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME, AUDIT_ACTION } from '@shinefold/config';
import { POST_PAGE_TYPE, RULE_LEVEL } from '@shinefold/config/constants';
import {
  MODULES_FIELD,
  TITLE_FIELD,
  validateContentDocument,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

import { copySectionsForPageAction } from './copy-sections-for-page-action';
import { lookupProblems } from './publish-checks/lookup-problems';

vi.mock('@platform/server/audit/record-audit-event');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('./publish-checks/lookup-problems');
vi.mock('@shinefold/config/content-model');
vi.mock('@shinefold/db');

const t = makeEnTranslator('contentEditor.publish');
const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_COPY_REVISION = MOCK_SECTION_REVISION + MOCK_CONTENT_REVISION;

const { copyModulesForPage, getContentDocuments, publishContentDocuments } =
  vi.mocked(queries.contentDocuments);

const copy = () =>
  copySectionsForPageAction(
    MOCK_TENANT_ID,
    CONTENT_SECTION.PAGES,
    MOCK_CONTENT_DOCUMENT_ID,
    mockPublishSetInput(),
  );

const MOCK_SECTION_USES = {
  [MOCK_SECTION_ID]: {
    referrers: [mockPageListRow({ type: POST_PAGE_TYPE })],
    templatePages: [],
  },
};

const copiedModule = (): TMaybeUndefined<TContentDocument> =>
  copyModulesForPage.mock.calls[0]?.[3][0];

describe(copySectionsForPageAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    vi.mocked(lookupProblems).mockResolvedValue([]);
    arrangePublishSetQueries({ uses: MOCK_SECTION_USES });
    copyModulesForPage.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
    getContentDocuments.mockImplementation(async (_tenantId, ids) =>
      ids.map((id) =>
        id === MOCK_SECTION_ID
          ? mockStoredContentDocument({
              document: MOCK_SECTION_DOCUMENT,
              revision: MOCK_SECTION_REVISION,
            })
          : mockStoredContentDocument({
              document: { ...MOCK_SECTION_DOCUMENT, _id: id },
              revision: MOCK_COPY_REVISION,
            }),
      ),
    );
  });

  describe('once copied', () => {
    beforeEach(async () => {
      await copy();
    });

    it('copies the shared section from its draft, titled as a copy', async () => {
      expect(copiedModule()).toEqual({
        ...MOCK_SECTION_DOCUMENT,
        _id: expect.not.stringMatching(MOCK_SECTION_ID),
        [TITLE_FIELD]: t('copyTitle', { title: MOCK_SECTION_TITLE }),
      });
    });

    it('points the page’s section at the copy at the revision the editor read', async () => {
      const [tenantId, page, revision] = copyModulesForPage.mock.calls[0] ?? [];
      expect([tenantId, revision]).toEqual([
        MOCK_TENANT_ID,
        MOCK_CONTENT_REVISION,
      ]);
      expect(page?.[MODULES_FIELD]).toEqual([
        { ...MOCK_SECTION_MEMBER, _ref: copiedModule()?._id },
      ]);
    });
  });

  it('names an untitled section’s copy by its type', async () => {
    arrangePublishSetQueries({
      isSectionUntitled: true,
      uses: MOCK_SECTION_USES,
    });

    await copy();

    expect(copiedModule()?.[TITLE_FIELD]).toBe(
      t('copyTitle', {
        title: mockUntitledTitle(MOCK_CTA_MODULE_TYPE),
      }),
    );
  });

  it('publishes the page with the copy in place of the original', async () => {
    await expect(copy()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [
        { id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_NEXT_CONTENT_REVISION },
        { id: copiedModule()?._id, revision: MOCK_COPY_REVISION },
      ],
      MOCK_CONTEXT.membership.userId,
      undefined,
    );
    expect(
      recordedAuditEvents(vi.mocked(recordAuditEvent)).map(
        ({ action, details }) => [action, details?.['documentId']],
      ),
    ).toEqual([
      [AUDIT_ACTION.CONTENT_PUBLISHED, MOCK_CONTENT_DOCUMENT_ID],
      [AUDIT_ACTION.CONTENT_PUBLISHED, copiedModule()?._id],
    ]);
  });

  it('returns the warnings found before the copy', async () => {
    const warning = mockLookupProblem([TITLE_FIELD], RULE_LEVEL.WARNING);
    vi.mocked(lookupProblems).mockImplementation(async (_, __, document) =>
      document === MOCK_SECTION_DOCUMENT ? [warning] : [],
    );

    await expect(copy()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
      problems: [
        {
          ...warning,
          path: [
            MODULES_FIELD,
            { _key: MOCK_SECTION_MEMBER._key },
            TITLE_FIELD,
          ],
        },
      ],
    });
  });

  it('copies nothing while a document has a problem', async () => {
    vi.mocked(validateContentDocument).mockReturnValue([
      mockContentProblem([TITLE_FIELD]),
    ]);

    await expect(copy()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.INVALID,
    });
    expect(copyModulesForPage).not.toHaveBeenCalled();
  });

  it('copies nothing when a section changed since the editor read it', async () => {
    await expect(
      copySectionsForPageAction(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PAGES,
        MOCK_CONTENT_DOCUMENT_ID,
        mockPublishSetInput({
          memberRevisions: { [MOCK_SECTION_ID]: MOCK_SECTION_REVISION + 1 },
        }),
      ),
    ).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE,
      values: { revision: MOCK_SECTION_REVISION, documentId: MOCK_SECTION_ID },
    });
    expect(copyModulesForPage).not.toHaveBeenCalled();
  });
});
