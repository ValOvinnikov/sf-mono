import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { contentPreviewTitlePath } from '@platform/utils/content-document-title/content-document-title';
import {
  PERSON_TYPE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { publishNewPerson } from './publish-new-person';
import { recordContentPublished } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';

vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));
vi.mock('./kind-template');
vi.mock('./record-content-audit-event');
vi.mock('./revalidate-content', () => ({ revalidateContent: vi.fn() }));
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      saveContentDocumentDraft: vi.fn(),
      publishContentDocument: vi.fn(),
    },
  },
}));

const MOCK_TOO_LONG_NAME_LENGTH = 101;
const MOCK_NAME_FIELD = contentPreviewTitlePath(PERSON_TYPE);
const {
  tenant: MOCK_TENANT,
  membership: { userId: MOCK_USER_ID },
} = mockEditorMembershipContext(mockReadyTenant());
const MOCK_PUBLISHED_PERSON = mockPersonDocument({ _id: MOCK_NEW_DOCUMENT_ID });
const { saveContentDocumentDraft: saveDraft, publishContentDocument: publish } =
  vi.mocked(queries.contentDocuments);

const publishPerson = () =>
  publishNewPerson(MOCK_TENANT, MOCK_USER_ID, MOCK_PERSON_NAME);

describe(publishNewPerson, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    saveDraft.mockResolvedValue(okResult({ revision: MOCK_CONTENT_REVISION }));
    publish.mockResolvedValue(
      okResult({
        id: MOCK_NEW_DOCUMENT_ID,
        revision: MOCK_NEXT_CONTENT_REVISION,
        before: undefined,
        after: MOCK_PUBLISHED_PERSON,
      }),
    );
  });

  it('saves a person with the name and publishes that revision', async () => {
    const result = await publishPerson();
    const [[tenantId, document, revision, userId] = []] = saveDraft.mock.calls;

    expect(tenantId).toBe(MOCK_TENANT.id);
    expect(document?._id).toBe(MOCK_NEW_DOCUMENT_ID);
    expect(document?.name).toBe(MOCK_PERSON_NAME);
    expect(revision).toBeUndefined();
    expect(userId).toBe(MOCK_USER_ID);
    expect(publish).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT.id,
      MOCK_NEW_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      MOCK_USER_ID,
    );
    expect(result).toEqual(okResult(MOCK_NEW_DOCUMENT_ID));
  });

  it('refuses a name longer than the model allows, and saves nothing', async () => {
    const result = await publishNewPerson(
      MOCK_TENANT,
      MOCK_USER_ID,
      MOCK_PERSON_NAME.padEnd(MOCK_TOO_LONG_NAME_LENGTH, MOCK_PERSON_NAME),
    );

    expect(result.ok).toBe(false);
    expect(result.ok ? undefined : result.error?.path).toEqual([
      MOCK_NAME_FIELD,
    ]);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('revalidates the site for, and records, the newly published person', async () => {
    await publishPerson();

    expect(revalidateContent).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT.id,
      operation: SANITY_WEBHOOK_OPERATION.CREATE,
      before: null,
      after: MOCK_PUBLISHED_PERSON,
    });
    expect(recordContentPublished).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT.id,
      {
        rootId: MOCK_NEW_DOCUMENT_ID,
        documents: [
          {
            id: MOCK_NEW_DOCUMENT_ID,
            revision: MOCK_NEXT_CONTENT_REVISION,
            before: undefined,
            after: MOCK_PUBLISHED_PERSON,
          },
        ],
        redirects: [],
      },
    );
  });

  it('publishes nothing when the save fails', async () => {
    saveDraft.mockResolvedValueOnce(errorResult(undefined));

    const result = await publishPerson();

    expect(result).toEqual(errorResult(undefined));
    expect(publish).not.toHaveBeenCalled();
  });

  it('reports no person when the publish fails', async () => {
    publish.mockResolvedValueOnce(errorResult(undefined));

    const result = await publishPerson();

    expect(result).toEqual(errorResult(undefined));
    expect(revalidateContent).not.toHaveBeenCalled();
    expect(recordContentPublished).not.toHaveBeenCalled();
  });
});
