import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import {
  ADDED_PAGE_TYPE,
  SUB_PAGE_BATCH_MAX,
} from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { arrangeNewDocumentSave } from '@platform/testing/content-editor/arrange-new-document-save';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
  SLUG_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import {
  reference,
  slug,
} from '@shinefold/config/starter-content/starter-fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { loadAddedPageForest } from './added-page-forest';
import { createSubPageAction } from './create-sub-page-action';
import { rankAfterWrite } from './rank-section-pages';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./added-page-forest', () => ({ loadAddedPageForest: vi.fn() }));
vi.mock('./rank-section-pages');
vi.mock('./kind-template');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { saveContentDocumentDraft: vi.fn() } },
}));

const subPageFaker = createMockFaker(8587);

const MOCK_TITLED_IDS = [
  subPageFaker.string.uuid(),
  subPageFaker.string.uuid(),
];
const MOCK_TITLES = ['Pricing, explained', 'Café crème'];
const MOCK_TITLE_SLUGS = ['pricing-explained', 'cafe-creme'];

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_SIBLING = mockPageTreeRow();
const MOCK_PARENT = mockPageTreeRow({
  language: LOCALE_ISO_CODES.DE,
  children: [MOCK_SIBLING],
});
const MOCK_DEEPEST = mockPageTreeRow();
const MOCK_MIDDLE = mockPageTreeRow({ children: [MOCK_DEEPEST] });
const MOCK_TOP = mockPageTreeRow({ children: [MOCK_MIDDLE] });

const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

describe(createSubPageAction, () => {
  beforeEach(() => {
    arrangeNewDocumentSave(CONTEXT);
    vi.mocked(loadAddedPageForest).mockResolvedValue([MOCK_PARENT, MOCK_TOP]);
  });

  it('saves a new page under the parent in its language, ranked last', async () => {
    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    expect(loadAddedPageForest).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant,
      MOCK_PARENT.id,
    );
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        _type: ADDED_PAGE_TYPE,
        [LANGUAGE_FIELD]: LOCALE_ISO_CODES.DE,
        [LANDING_PARENT_FIELD]: reference(MOCK_PARENT.id),
      }),
      undefined,
      CONTEXT.membership.userId,
    );
    expect(rankAfterWrite).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      parentId: MOCK_PARENT.id,
      language: LOCALE_ISO_CODES.DE,
      pageIds: [MOCK_SIBLING.id, MOCK_NEW_DOCUMENT_ID],
    });
  });

  it.each([
    ['a parent that is gone', 'missing'],
    ['a parent at the deepest level', MOCK_DEEPEST.id],
  ])('refuses %s', async (_, parentId) => {
    await expect(
      createSubPageAction(MOCK_TENANT_ID, parentId),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a sub-page on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('saves a page per title, addressed from it and ranked last in order', async () => {
    vi.mocked(crypto.randomUUID)
      .mockReturnValueOnce(
        MOCK_TITLED_IDS[0] as ReturnType<typeof crypto.randomUUID>,
      )
      .mockReturnValueOnce(
        MOCK_TITLED_IDS[1] as ReturnType<typeof crypto.randomUUID>,
      );

    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id, MOCK_TITLES),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_TITLED_IDS[1],
    });
    MOCK_TITLES.forEach((title, index) => {
      expect(saveDraft).toHaveBeenNthCalledWith(
        index + 1,
        MOCK_TENANT_ID,
        expect.objectContaining({
          _id: MOCK_TITLED_IDS[index],
          [TITLE_FIELD]: title,
          [SLUG_FIELD]: slug(MOCK_TITLE_SLUGS[index] ?? ''),
          [LANDING_PARENT_FIELD]: reference(MOCK_PARENT.id),
        }),
        undefined,
        CONTEXT.membership.userId,
      );
    });
    expect(rankAfterWrite).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      parentId: MOCK_PARENT.id,
      language: LOCALE_ISO_CODES.DE,
      pageIds: [MOCK_SIBLING.id, ...MOCK_TITLED_IDS],
    });
  });

  it.each([
    ['no titles', []],
    ['a blank title', [' ']],
    [
      'more titles than one batch allows',
      subPageFaker.helpers.multiple(() => subPageFaker.lorem.word(), {
        count: SUB_PAGE_BATCH_MAX + 1,
      }),
    ],
  ])('refuses %s without saving', async (_, titles) => {
    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id, titles),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });
});
