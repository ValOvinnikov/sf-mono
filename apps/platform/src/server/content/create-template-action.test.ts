import {
  arrangeNewDocumentSave,
  savedNewDocument,
} from '@platform/testing/content-editor/arrange-new-document-save';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_CONTENT_OWNER_ONLY_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { MOCK_LANDING_TEMPLATE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_HOME_TEMPLATE_TYPE } from '@platform/testing/content-editor/template-list-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import {
  createTemplateAction,
  type TCreateTemplateInput,
} from './create-template-action';
import { isAtContentCeiling } from './is-at-content-ceiling';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./is-at-content-ceiling');
vi.mock('./discard-orphan-page-template');
vi.mock('./kind-template');
vi.mock('@shinefold/db');

const templateFaker = createMockFaker(89931);
const MOCK_TEMPLATE_TITLE = templateFaker.lorem.words(2);
const MOCK_SOURCE_BODY = templateFaker.lorem.sentence();
const MOCK_NOT_A_TEMPLATE_TYPE = 'page_home' as TCreateTemplateInput['type'];
const CONTEXT = mockMembershipContext(mockReadyTenant());
const { getContentDocument, saveContentDocumentDraft: saveDraft } = vi.mocked(
  queries.contentDocuments,
);

const create = (overrides: Partial<TCreateTemplateInput> = {}) =>
  createTemplateAction(MOCK_TENANT_ID, {
    title: MOCK_TEMPLATE_TITLE,
    type: MOCK_LANDING_TEMPLATE_TYPE,
    ...overrides,
  });

const arrangeSource = (type = MOCK_LANDING_TEMPLATE_TYPE) => {
  getContentDocument.mockResolvedValueOnce(
    mockStoredContentDocument({
      document: {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: type,
        [TITLE_FIELD]: templateFaker.lorem.words(3),
        body: MOCK_SOURCE_BODY,
      },
    }),
  );
};

describe(createTemplateAction, () => {
  beforeEach(() => {
    arrangeNewDocumentSave(CONTEXT);
  });

  it('saves a blank template draft with its name and kind', async () => {
    await expect(create()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    expect(getContentDocument).not.toHaveBeenCalled();
    expect(savedNewDocument()).toMatchObject({
      _id: MOCK_NEW_DOCUMENT_ID,
      _type: MOCK_LANDING_TEMPLATE_TYPE,
      [TITLE_FIELD]: MOCK_TEMPLATE_TITLE,
    });
  });

  it('saves a copy of another template under the new name', async () => {
    arrangeSource();

    await expect(
      create({ copyOfId: MOCK_CONTENT_DOCUMENT_ID }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(savedNewDocument()).toEqual({
      _id: MOCK_NEW_DOCUMENT_ID,
      _type: MOCK_LANDING_TEMPLATE_TYPE,
      [TITLE_FIELD]: MOCK_TEMPLATE_TITLE,
      body: MOCK_SOURCE_BODY,
    });
  });

  it('refuses an editor', async () => {
    arrangeNewDocumentSave(mockEditorMembershipContext(CONTEXT.tenant));

    await expect(create()).resolves.toEqual(MOCK_CONTENT_OWNER_ONLY_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'a blank name', input: { title: ' ' } },
    {
      case: 'a type that is not a template',
      input: { type: MOCK_NOT_A_TEMPLATE_TYPE },
    },
  ])('refuses $case', async ({ input }) => {
    await expect(
      createTemplateAction(MOCK_TENANT_ID, {
        title: MOCK_TEMPLATE_TITLE,
        type: MOCK_LANDING_TEMPLATE_TYPE,
        ...input,
      }),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a copy of a template of another kind', async () => {
    arrangeSource(MOCK_HOME_TEMPLATE_TYPE);

    await expect(
      create({ copyOfId: MOCK_CONTENT_DOCUMENT_ID }),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a copy of a document that is not a template', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockLinkDocument() }),
    );

    await expect(
      create({ copyOfId: MOCK_CONTENT_DOCUMENT_ID }),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a template at the content ceiling', async () => {
    vi.mocked(isAtContentCeiling).mockResolvedValueOnce(true);

    await expect(create()).resolves.toEqual(MOCK_CONTENT_AT_CEILING_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });
});
