import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { loadModuleUses } from '@platform/server/content-editor/module-uses';
import {
  MOCK_CONTENT_REVISION,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockModuleUses,
  mockUsePages,
} from '@platform/testing/content-editor/module-row-fixtures';
import {
  MOCK_SECTION_DOCUMENT,
  MOCK_SECTION_ID,
  MOCK_SECTION_TITLE,
  mockPublishSetInput,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_COPY } from '@shinefold/db/constants';

import {
  admitContentRevisionAction,
  findSectionDocument,
} from './admit-content-revision-action';
import { publishContentAction } from './publish-content-action';
import { publishModuleAction } from './publish-module-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/module-uses');
vi.mock('@platform/utils/env/env');
vi.mock('@platform/utils/logger/logger');
vi.mock('./admit-content-revision-action');
vi.mock('./publish-content-action');
vi.mock('@shinefold/db');

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_PAGES = mockUsePages(2);
const MOCK_PUBLISHED = {
  outcome: ACTION_OUTCOME.SUCCESS,
  revision: MOCK_CONTENT_REVISION + 1,
};

const publish = (isEverywhere = false) =>
  publishModuleAction(
    MOCK_TENANT_ID,
    MOCK_SECTION_ID,
    mockPublishSetInput({ isEverywhere }),
  );

describe(publishModuleAction, () => {
  beforeEach(() => {
    vi.mocked(admitContentRevisionAction).mockResolvedValue({
      isAdmitted: true,
      context: mockMembershipContext(MOCK_TENANT),
      section: CONTENT_SECTION.MODULES,
      revision: MOCK_CONTENT_REVISION,
    });
    vi.mocked(findSectionDocument).mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_SECTION_DOCUMENT }),
    );
    vi.mocked(loadModuleUses).mockResolvedValue(
      mockModuleUses({ pages: MOCK_PAGES }),
    );
    vi.mocked(publishContentAction).mockResolvedValue(MOCK_PUBLISHED);
  });

  it('asks first when the module is live on other pages', async () => {
    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES,
      sharedChanges: [
        {
          id: MOCK_SECTION_ID,
          type: MOCK_SECTION_DOCUMENT._type,
          title: MOCK_SECTION_TITLE,
          pages: MOCK_PAGES,
        },
      ],
    });
    expect(loadModuleUses).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_SECTION_ID,
      CONTENT_COPY.PUBLISHED,
      MOCK_TENANT.locale,
    );
    expect(publishContentAction).not.toHaveBeenCalled();
  });

  it('publishes everywhere once confirmed', async () => {
    await expect(publish(true)).resolves.toEqual({
      ...MOCK_PUBLISHED,
      published: [],
    });
    expect(loadModuleUses).not.toHaveBeenCalled();
    expect(publishContentAction).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      CONTENT_SECTION.MODULES,
      MOCK_SECTION_ID,
      { revision: MOCK_CONTENT_REVISION },
    );
  });

  it('publishes straight away when no live page uses the module', async () => {
    vi.mocked(loadModuleUses).mockResolvedValueOnce(mockModuleUses());

    await expect(publish()).resolves.toEqual({
      ...MOCK_PUBLISHED,
      published: [],
    });
  });

  it('passes a refusal on without asking', async () => {
    vi.mocked(admitContentRevisionAction).mockResolvedValueOnce({
      isAdmitted: false,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    const refusal = {
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    };
    vi.mocked(publishContentAction).mockResolvedValueOnce(refusal);

    await expect(publish()).resolves.toEqual(refusal);
  });

  it('logs and fails when the pages using it cannot be read', async () => {
    vi.mocked(loadModuleUses).mockRejectedValueOnce(new Error());

    await expect(publish()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_FAILED,
      expect.objectContaining({ documentId: MOCK_SECTION_ID }),
    );
    expect(publishContentAction).not.toHaveBeenCalled();
  });
});
