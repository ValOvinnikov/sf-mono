import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { TRANSLATION_STATE } from '@platform/constants/content-language';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockPageTranslation } from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_CONTENT_OWNER_ONLY_RESULT,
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
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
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
import { isAtContentCeiling } from './is-at-content-ceiling';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/content-permissions/content-permissions', () => ({
  canTakeContentAction: vi.fn(() => true),
}));
vi.mock('@platform/utils/logger/logger');
vi.mock('./is-at-content-ceiling');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      createContentDocumentTranslation: vi.fn(),
    },
    contentRules: { getDefaultLanguagePage: vi.fn() },
  },
}));

const { NL, FR } = LOCALE_ISO_CODES;
const MOCK_TENANT = mockReadyTenant({ additionalLocales: [NL] });
const MOCK_CONTEXT = mockEditorMembershipContext(MOCK_TENANT);
const {
  getContentDocument,
  createContentDocumentTranslation: createTranslation,
} = vi.mocked(queries.contentDocuments);
const { getDefaultLanguagePage } = vi.mocked(queries.contentRules);
const MOCK_SOURCE = mockLandingPageDocument({
  [TEMPLATE_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
});
const MOCK_ERROR = new Error(CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED);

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
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    createTranslation.mockResolvedValue(okResult({ revision: 1 }));
  });

  describe('with a page to copy', () => {
    beforeEach(() => {
      arrangeSource(MOCK_SOURCE);
    });

    it('copies the content and its template into the chosen language', async () => {
      const result = await translate();

      expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.DRAFT,
      );
      expect(getDefaultLanguagePage).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        MOCK_SOURCE,
        MOCK_TENANT.locale,
      );
      expect(createTranslation).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        MOCK_CONTENT_DOCUMENT_ID,
        { ...MOCK_SOURCE, _id: MOCK_COPY_DOCUMENT_ID, language: NL },
        MOCK_CONTEXT.membership.userId,
      );
      expect(result).toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        id: MOCK_COPY_DOCUMENT_ID,
      });
    });

    it('gives the new version the template of the default-language page', async () => {
      const defaultTemplate = mockReference(MOCK_COPY_DOCUMENT_ID);
      getDefaultLanguagePage.mockResolvedValueOnce(
        mockLandingPageDocument({ [TEMPLATE_FIELD]: defaultTemplate }),
      );

      await translate();

      expect(createTranslation).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        MOCK_CONTENT_DOCUMENT_ID,
        expect.objectContaining({ [TEMPLATE_FIELD]: defaultTemplate }),
        MOCK_CONTEXT.membership.userId,
      );
    });

    it.each([
      [
        'opens the version someone else created first',
        false,
        { outcome: ACTION_OUTCOME.SUCCESS, id: MOCK_CONTENT_DOCUMENT_ID },
      ],
      [
        'refuses when that language has a version in the trash',
        true,
        { outcome: ACTION_OUTCOME.REFUSED, reason: TRANSLATION_STATE.IN_TRASH },
      ],
    ])('%s', async (_case, isInTrash, expected) => {
      createTranslation.mockResolvedValueOnce(
        errorResult(
          mockPageTranslation({
            id: MOCK_CONTENT_DOCUMENT_ID,
            language: NL,
            isInTrash,
          }),
        ),
      );

      const result = await translate();

      expect(result).toEqual(expected);
    });

    it('refuses a viewer who may not create that page', async () => {
      vi.mocked(canTakeContentAction).mockReturnValueOnce(false);

      const result = await translate();

      expect(result).toEqual(MOCK_CONTENT_OWNER_ONLY_RESULT);
      expect(canTakeContentAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_CONTEXT.viewer,
        MOCK_SOURCE._type,
        CONTENT_ACTION.CREATE,
      );
      expect(createTranslation).not.toHaveBeenCalled();
    });

    it('refuses a new version at the content ceiling', async () => {
      vi.mocked(isAtContentCeiling).mockResolvedValueOnce(true);

      const result = await translate();

      expect(result).toEqual(MOCK_CONTENT_AT_CEILING_RESULT);
      expect(isAtContentCeiling).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT.id,
        MOCK_SOURCE._type,
      );
      expect(createTranslation).not.toHaveBeenCalled();
    });

    it('logs a failed write and reports it', async () => {
      createTranslation.mockRejectedValueOnce(MOCK_ERROR);

      const result = await translate();

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        CONTENT_EDITOR_LOG.CREATE_TRANSLATION_FAILED,
        expect.objectContaining({ tenantId: MOCK_TENANT.id, language: NL }),
      );
    });
  });

  it('leaves a page without a template without one', async () => {
    arrangeSource(omit(MOCK_SOURCE, [TEMPLATE_FIELD]));

    await translate();

    expect(createTranslation).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT.id,
      MOCK_CONTENT_DOCUMENT_ID,
      expect.not.objectContaining({ [TEMPLATE_FIELD]: expect.anything() }),
      MOCK_CONTEXT.membership.userId,
    );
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
    ['a language the site does not offer', MOCK_SOURCE, FR],
    ['a document that is not a page per language', mockLinkDocument(), NL],
    [
      'the cookie statement, which the site writes itself',
      mockLandingPageDocument({ _type: LOCKED_PAGE_TYPE }),
      NL,
    ],
  ])('refuses %s', async (_case, document, language) => {
    arrangeSource(document);

    const result = await translate(language);

    expect(result).toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(createTranslation).not.toHaveBeenCalled();
  });
});
