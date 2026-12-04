import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { TRANSLATION_STATE } from '@platform/constants/content-language';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_COPY_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';
import { omit } from 'remeda';

import { createTranslationAction } from './create-translation-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      createContentDocumentTranslation: vi.fn(),
    },
  },
}));

const { NL, FR } = LOCALE_ISO_CODES;
const TENANT = mockReadyTenant({ additionalLocales: [NL] });
const CONTEXT = mockEditorMembershipContext(TENANT);
const {
  getContentDocument,
  createContentDocumentTranslation: createTranslation,
} = vi.mocked(queries.contentDocuments);
const SOURCE = mockLandingPageDocument({
  [TEMPLATE_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
});
const ERROR = new Error(CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED);

const arrangeSource = (document: TContentDocument) => {
  getContentDocument.mockResolvedValueOnce(
    mockStoredContentDocument({ document }),
  );
};

const translate = (language: string = NL) =>
  createTranslationAction(
    MOCK_TENANT_ID,
    CONTENT_SECTION.PAGES,
    MOCK_CONTENT_DOCUMENT_ID,
    language,
  );

describe(createTranslationAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_COPY_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    createTranslation.mockResolvedValue(okResult({ revision: 1 }));
  });

  describe('with a page to copy', () => {
    beforeEach(() => {
      arrangeSource(SOURCE);
    });

    it('copies the content into the chosen language, minus uncopied fields', async () => {
      const result = await translate();

      expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
        TENANT.id,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.DRAFT,
      );
      expect(createTranslation).toHaveBeenCalledExactlyOnceWith(
        TENANT.id,
        MOCK_CONTENT_DOCUMENT_ID,
        {
          ...omit(SOURCE, [TEMPLATE_FIELD]),
          _id: MOCK_COPY_DOCUMENT_ID,
          language: NL,
        },
        CONTEXT.membership.userId,
      );
      expect(result).toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        id: MOCK_COPY_DOCUMENT_ID,
      });
    });

    it('opens the version someone else created first', async () => {
      createTranslation.mockResolvedValueOnce(
        errorResult({
          id: MOCK_CONTENT_DOCUMENT_ID,
          language: NL,
          hasDraft: true,
          hasPublished: false,
          isInTrash: false,
        }),
      );

      const result = await translate();

      expect(result).toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        id: MOCK_CONTENT_DOCUMENT_ID,
      });
    });

    it('refuses when that language has a version in the trash', async () => {
      createTranslation.mockResolvedValueOnce(
        errorResult({
          id: MOCK_CONTENT_DOCUMENT_ID,
          language: NL,
          hasDraft: true,
          hasPublished: false,
          isInTrash: true,
        }),
      );

      const result = await translate();

      expect(result).toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: TRANSLATION_STATE.IN_TRASH,
      });
    });

    it('logs a failed write and reports it', async () => {
      createTranslation.mockRejectedValueOnce(ERROR);

      const result = await translate();

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED,
        expect.objectContaining({ tenantId: TENANT.id, language: NL }),
      );
    });
  });

  it('refuses on an archived site before reading', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({ deprovisionedAt: MOCK_ARCHIVED_AT }),
      ),
    );

    const result = await translate();

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it.each([
    ['a language the site does not offer', SOURCE, FR],
    ['a document that is not a page per language', mockLinkDocument(), NL],
  ])('refuses %s', async (_case, document, language) => {
    arrangeSource(document);

    const result = await translate(language);

    expect(result).toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(createTranslation).not.toHaveBeenCalled();
  });
});
