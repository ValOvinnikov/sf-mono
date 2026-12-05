import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { TRANSLATION_STATE } from '@platform/constants/content-language';
import messages from '@platform/i18n/messages/en.json';
import { usePathname } from '@platform/i18n/navigation';
import { createTranslationAction } from '@platform/server/content/create-translation-action';
import {
  DUTCH_QUERY,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_AT_CEILING_RESULT,
  MOCK_COPY_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { MOCK_PAGE_TITLE } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import {
  contentDocumentHref,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import {
  TranslationMissing,
  type TTranslationMissingProps,
} from './translation-missing';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-translation-action');
vi.mock('@platform/utils/load-document/load-document');

const { EN, NL } = LOCALE_ISO_CODES;
const { languageNames } = messages;
const t = makeEnTranslator('contentLanguage');
const PAGES_PATH = adminRoutes.dashboardContent(CONTENT_SECTION.PAGES);
const EDITOR_PATH = contentDocumentHref(PAGES_PATH, MOCK_CONTENT_DOCUMENT_ID);
const DUTCH = { language: languageNames.NL };
const CREATE_DUTCH = t('createVersion', DUTCH);

const renderMissing = (
  overrides: Partial<TTranslationMissingProps> = {},
  languageState = mockContentLanguageState({ current: NL }),
) =>
  renderInContentLanguage(
    <TranslationMissing
      title={MOCK_PAGE_TITLE}
      source={{
        tenantId: MOCK_TENANT_ID,
        section: CONTENT_SECTION.PAGES,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        language: EN,
      }}
      state={TRANSLATION_STATE.MISSING}
      archivedAt={undefined}
      {...overrides}
    />,
    languageState,
  );

describe(`<${TranslationMissing.name}/>`, () => {
  let user: UserEvent;
  let router: ReturnType<typeof mockLocaleRouter>;

  beforeEach(() => {
    user = userEvent.setup();
    router = mockLocaleRouter();
    vi.mocked(usePathname).mockReturnValue(EDITOR_PATH);
  });

  it('names the open page and says the language has no version', () => {
    renderMissing();

    const title = screen.getByRole('heading', { level: 1 });
    const state = screen.getByRole('heading', { level: 2 });
    const hint = screen.getByText(
      t('createHint', { source: languageNames.EN }),
    );

    expect(title).toHaveTextContent(MOCK_PAGE_TITLE);
    expect(state).toHaveTextContent(t('missingTitle', DUTCH));
    expect(hint).toBeVisible();
  });

  it('creates the version and opens its editor in that language', async () => {
    vi.mocked(createTranslationAction).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_COPY_DOCUMENT_ID,
    });
    renderMissing();

    const create = screen.getByRole('button', { name: CREATE_DUTCH });
    await user.click(create);

    expect(createTranslationAction).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      CONTENT_SECTION.PAGES,
      MOCK_CONTENT_DOCUMENT_ID,
      NL,
    );
    expect(loadDocument).toHaveBeenCalledExactlyOnceWith(
      `${contentDocumentHref(PAGES_PATH, MOCK_COPY_DOCUMENT_ID)}?${DUTCH_QUERY}`,
    );
  });

  it('shows the trash state when the version turns out to be in the trash', async () => {
    vi.mocked(createTranslationAction).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: TRANSLATION_STATE.IN_TRASH,
    });
    renderMissing();

    const create = screen.getByRole('button', { name: CREATE_DUTCH });
    await user.click(create);

    expect(router.refresh).toHaveBeenCalledOnce();
    expect(loadDocument).not.toHaveBeenCalled();
  });

  it('says when the version could not be created', async () => {
    vi.mocked(createTranslationAction).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    renderMissing();

    const create = screen.getByRole('button', { name: CREATE_DUTCH });
    await user.click(create);
    const toast = await screen.findByText(t('createFailed', DUTCH));

    expect(toast).toBeVisible();
  });

  it('says the site holds as many pages and posts as it can', async () => {
    vi.mocked(createTranslationAction).mockResolvedValueOnce(
      MOCK_CONTENT_AT_CEILING_RESULT,
    );
    renderMissing();

    const create = screen.getByRole('button', { name: CREATE_DUTCH });
    await user.click(create);
    const toast = await screen.findByText(
      makeEnTranslator('contentList')('refusal.AT_CEILING'),
    );

    expect(toast).toBeVisible();
    expect(loadDocument).not.toHaveBeenCalled();
  });

  it('links a version in the trash to Trash, with no create action', () => {
    renderMissing({ state: TRANSLATION_STATE.IN_TRASH });

    const trash = screen.getByRole('link', { name: t('openTrash') });
    const create = screen.queryByRole('button', { name: CREATE_DUTCH });

    expect(trash).toHaveAttribute(
      'href',
      `${contentSectionPathOf(EDITOR_PATH)(CONTENT_SECTION.TRASH)}?${DUTCH_QUERY}`,
    );
    expect(create).not.toBeInTheDocument();
  });

  it.each([
    [
      'a cookie statement being added',
      { state: TRANSLATION_STATE.BEING_ADDED },
    ],
    ['an archived site', { archivedAt: MOCK_ARCHIVED_AT }],
  ])('offers no create action for %s', (_case, overrides) => {
    renderMissing(overrides);

    const create = screen.queryByRole('button', { name: CREATE_DUTCH });

    expect(create).not.toBeInTheDocument();
  });

  it('says the site is archived and offers no plan for the language', () => {
    renderMissing(
      { archivedAt: MOCK_ARCHIVED_AT },
      mockContentLanguageState({ current: NL, live: [EN] }),
    );

    const archived = screen.getByText(messages.archivedTenantNotice.title);
    const kept = screen.queryByText(t('keptTitle', DUTCH));

    expect(archived).toBeVisible();
    expect(kept).not.toBeInTheDocument();
  });
});
