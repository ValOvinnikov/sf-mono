import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MODULE_PICKER_REFUSAL } from '@platform/constants/module-picker';
import messages from '@platform/i18n/messages/en.json';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { arrangeNewDocumentSave } from '@platform/testing/content-editor/arrange-new-document-save';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { ACTION_OUTCOME } from '@shinefold/config';
import { MODULE_PACK } from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { createModuleAction } from './create-module-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./discard-orphan-page-template');
vi.mock('./kind-template');
vi.mock('@shinefold/db');
vi.mock(
  import('@platform/utils/content-permissions/content-permissions'),
  async (importOriginal) => {
    const actual = await importOriginal();
    return { canTakeContentAction: vi.fn(actual.canTakeContentAction) };
  },
);

const moduleFaker = createMockFaker(84821);
const MOCK_PAGE_TITLE = moduleFaker.lorem.words(2);
const MOCK_LONG_PAGE_TITLE = moduleFaker.string.alpha({ length: 400 });
const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const t = makeEnTranslator('modulePicker');

const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

const createModule = (type: string) =>
  createModuleAction(MOCK_TENANT_ID, CONTENT_SECTION.PAGES, {
    type,
    pageTitle: MOCK_PAGE_TITLE,
  });

describe(createModuleAction, () => {
  beforeEach(() => {
    arrangeNewDocumentSave(CONTEXT);
    vi.mocked(buildContentModelContext).mockResolvedValue({
      ...MOCK_CONTENT_MODEL_CONTEXT,
      entitledModulePacks: [MODULE_PACK.CORE],
    });
  });

  it('saves a new module draft titled for its page', async () => {
    await expect(createModule(MOCK_CTA_MODULE_TYPE)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    const [[, document] = []] = saveDraft.mock.calls;
    expect(document?._type).toBe(MOCK_CTA_MODULE_TYPE);
    expect(document?.[TITLE_FIELD]).toBe(
      t('moduleTitle', {
        type: messages.contentModel.module_cta.title,
        page: MOCK_PAGE_TITLE,
      }),
    );
  });

  it('titles a module made outside a page by its type alone', async () => {
    await createModuleAction(MOCK_TENANT_ID, CONTENT_SECTION.MODULES, {
      type: MOCK_CTA_MODULE_TYPE,
    });

    const [[, document] = []] = saveDraft.mock.calls;
    expect(document?.[TITLE_FIELD]).toBe(
      messages.contentModel.module_cta.title,
    );
  });

  it.each([
    { name: 'a type that is not a module', type: 'page_home' },
    { name: 'an unknown type', type: 'module_unknown' },
  ])('refuses $name', async ({ type }) => {
    await expect(createModule(type)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MODULE_PICKER_REFUSAL.NOT_FOUND,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a viewer the permission turns away, before reading the plan', async () => {
    vi.mocked(canTakeContentAction).mockReturnValueOnce(false);

    await expect(createModule(MOCK_CTA_MODULE_TYPE)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MODULE_PICKER_REFUSAL.OWNER_ONLY,
    });
    expect(buildContentModelContext).not.toHaveBeenCalled();
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a module type the plan does not include', async () => {
    await expect(createModule(MOCK_PRICING_MODULE_TYPE)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MODULE_PICKER_REFUSAL.LOCKED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a page title that is blank', async () => {
    await expect(
      createModuleAction(MOCK_TENANT_ID, CONTENT_SECTION.PAGES, {
        type: MOCK_CTA_MODULE_TYPE,
        pageTitle: ' ',
      }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MODULE_PICKER_REFUSAL.NOT_FOUND,
    });
  });

  it('creates a module for a page with a very long title', async () => {
    await expect(
      createModuleAction(MOCK_TENANT_ID, CONTENT_SECTION.PAGES, {
        type: MOCK_CTA_MODULE_TYPE,
        pageTitle: MOCK_LONG_PAGE_TITLE,
      }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });
});
