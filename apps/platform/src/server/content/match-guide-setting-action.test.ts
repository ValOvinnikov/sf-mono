import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentEditorContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  SECTION_NAVIGATION_TITLE_FIELD,
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentDocumentTranslation } from '@shinefold/db/queries/content-documents/list-content-document-translations';
import { errorResult, okResult } from '@shinefold/utils';

import { matchGuideSettingAction } from './match-guide-setting-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentTranslations: vi.fn(),
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const {
  listContentDocumentTranslations,
  getContentDocument,
  saveContentDocumentDraft,
} = vi.mocked(queries.contentDocuments);

const MOCK_ENGLISH_ID = mockPageId();
const MOCK_DUTCH_ID = mockPageId();
const MOCK_FRENCH_ID = mockPageId();
const MOCK_DUTCH_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_DUTCH_ID,
  language: LOCALE_ISO_CODES.NL,
});
const MOCK_FRENCH_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_FRENCH_ID,
  language: LOCALE_ISO_CODES.FR,
  [SHOW_PREVIOUS_NEXT_LINKS_FIELD]: false,
});
const MOCK_DUTCH_REVISION = 7;

const mockTranslation = (
  id: string,
  language: string,
  isInTrash = false,
): TContentDocumentTranslation => ({
  id,
  language,
  hasDraft: true,
  hasPublished: true,
  isInTrash,
});

const DOCUMENTS: Record<string, TContentDocument> = {
  [MOCK_DUTCH_ID]: MOCK_DUTCH_DOCUMENT,
  [MOCK_FRENCH_ID]: MOCK_FRENCH_DOCUMENT,
};

const match = (
  field: string = SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  pageId = MOCK_ENGLISH_ID,
) => matchGuideSettingAction(MOCK_TENANT_ID, pageId, field, false);

describe(matchGuideSettingAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(mockContentEditorContext());
    listContentDocumentTranslations.mockResolvedValue([
      mockTranslation(MOCK_ENGLISH_ID, LOCALE_ISO_CODES.EN),
      mockTranslation(MOCK_DUTCH_ID, LOCALE_ISO_CODES.NL),
      mockTranslation(MOCK_FRENCH_ID, LOCALE_ISO_CODES.FR),
    ]);
    getContentDocument.mockImplementation(async (_tenantId, id) =>
      mockStoredContentDocument({
        document: DOCUMENTS[id],
        revision: MOCK_DUTCH_REVISION,
      }),
    );
    saveContentDocumentDraft.mockResolvedValue(okResult({ revision: 8 }));
  });

  it("writes the value to each translation's draft that differs", async () => {
    await expect(match()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      { ...MOCK_DUTCH_DOCUMENT, [SHOW_PREVIOUS_NEXT_LINKS_FIELD]: false },
      MOCK_DUTCH_REVISION,
      expect.any(String),
    );
  });

  it('leaves a translation in the trash alone', async () => {
    listContentDocumentTranslations.mockResolvedValue([
      mockTranslation(MOCK_ENGLISH_ID, LOCALE_ISO_CODES.EN),
      mockTranslation(MOCK_DUTCH_ID, LOCALE_ISO_CODES.NL, true),
    ]);

    await match();

    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it.each([
    [
      'refuses a field that is not a guide switch',
      () => match(SECTION_NAVIGATION_TITLE_FIELD),
      CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    ],
    [
      'refuses a page that is not in the default language',
      () => match(SHOW_PREVIOUS_NEXT_LINKS_FIELD, MOCK_DUTCH_ID),
      CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    ],
  ])('%s', async (_, run, reason) => {
    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses on an archived site', async () => {
    vi.mocked(findContentEditor).mockResolvedValue(
      mockMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(match()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED,
    });
  });

  it('refuses someone no longer allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValue(undefined);

    await expect(match()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED,
    });
  });

  it('fails, and logs it, when a translation changed elsewhere', async () => {
    saveContentDocumentDraft.mockResolvedValue(errorResult(undefined));

    await expect(match()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.MATCH_SETTING_FAILED,
      expect.objectContaining({ documentId: MOCK_ENGLISH_ID }),
    );
  });
});
