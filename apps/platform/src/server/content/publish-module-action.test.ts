import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import { MOCK_LANDING_TEMPLATE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  arrangePublishSetQueries,
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_REVISION,
  MOCK_SECTION_TITLE,
  mockPublishSetInput,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { validateContentDocument } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { publishModuleAction } from './publish-module-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/env/env');
vi.mock('./revalidate-content');
vi.mock('@shinefold/config/content-model');
vi.mock('@shinefold/db');

const MOCK_CONTEXT = mockMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_OTHER_PAGE = mockPageListRow();

const { publishContentDocuments } = vi.mocked(queries.contentDocuments);

const publish = (input = mockPublishSetInput()) =>
  publishModuleAction(MOCK_TENANT_ID, MOCK_SECTION_ID, {
    ...input,
    revision: MOCK_SECTION_REVISION,
  });

const arrangeModuleUsedOn = (
  ...referrers: ReturnType<typeof mockPageListRow>[]
) => {
  arrangePublishSetQueries({
    uses: { [MOCK_SECTION_ID]: { referrers, templatePages: [] } },
  });
  vi.mocked(queries.contentDocuments.getContentDocument).mockResolvedValue(
    mockStoredContentDocument({
      document: MOCK_SECTION_DOCUMENT,
      revision: MOCK_SECTION_REVISION,
    }),
  );
};

describe(publishModuleAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(validateContentDocument).mockReturnValue([]);
    arrangeModuleUsedOn();
  });

  it('publishes the module alone at the revision the editor read', async () => {
    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      [{ id: MOCK_SECTION_ID, revision: MOCK_SECTION_REVISION }],
      MOCK_CONTEXT.membership.userId,
    );
  });

  it('publishes when the module is placed only on a template', async () => {
    arrangeModuleUsedOn(mockPageListRow({ type: MOCK_LANDING_TEMPLATE_TYPE }));

    await expect(publish()).resolves.toMatchObject({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  describe('when the module is live on a page', () => {
    beforeEach(() => {
      arrangeModuleUsedOn(MOCK_OTHER_PAGE);
    });

    it('returns the pages it is live on, and publishes nothing', async () => {
      await expect(publish()).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
        sharedChanges: [
          {
            id: MOCK_SECTION_ID,
            type: MOCK_SECTION_DOCUMENT._type,
            title: MOCK_SECTION_TITLE,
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

    it('publishes everywhere when told to', async () => {
      await expect(
        publish(mockPublishSetInput({ isEverywhere: true })),
      ).resolves.toMatchObject({ outcome: ACTION_OUTCOME.SUCCESS });
    });
  });

  it('refuses input it cannot read, publishing nothing', async () => {
    await expect(
      publishModuleAction(MOCK_TENANT_ID, MOCK_SECTION_ID, {
        ...mockPublishSetInput(),
        revision: Number.NaN,
      }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.NOT_FOUND,
    });
    expect(publishContentDocuments).not.toHaveBeenCalled();
  });
});
