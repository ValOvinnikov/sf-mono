import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { emptyContentTrashAction } from './empty-content-trash-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { emptyContentTrash: vi.fn() } },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const { emptyContentTrash } = vi.mocked(queries.contentDocuments);

describe(emptyContentTrashAction, () => {
  beforeEach(() => {
    emptyContentTrash.mockResolvedValue(1);
  });

  it('lets an operator empty the site’s trash', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockOperatorMembershipContext(MOCK_TENANT),
    );

    const result = await emptyContentTrashAction(MOCK_TENANT_ID);

    expect(emptyContentTrash).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('refuses an editor without emptying', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(emptyContentTrashAction(MOCK_TENANT_ID)).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_ALLOWED),
    );
    expect(emptyContentTrash).not.toHaveBeenCalled();
  });
});
