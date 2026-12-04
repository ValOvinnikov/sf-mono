import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { GUIDE_SEARCH_PARAM } from '@platform/constants/guide';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import {
  DUTCH_QUERY,
  keptLanguageTitle,
  languageSwitcherName,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { customRender, screen, within } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { COLOR_MODE } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import {
  GuideBuilderView,
  type TGuideBuilderViewProps,
} from './guide-builder-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const guideFaker = createMockFaker(8586);

const t = makeEnTranslator('guide');
const tTree = makeEnTranslator('pageTree');
const tEditor = makeEnTranslator('contentEditor');
const tPreview = makeEnTranslator('contentPreview');
const MOCK_CHAPTER_TITLE = guideFaker.lorem.words(2);
const MOCK_SECOND_CHAPTER_TITLE = guideFaker.lorem.words(3);
const MOCK_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_CHAPTER = mockPageTreeRow({
  title: MOCK_CHAPTER_TITLE,
  children: [MOCK_PAGE],
});
const MOCK_SECOND_CHAPTER = mockPageTreeRow({
  title: MOCK_SECOND_CHAPTER_TITLE,
});
const MOCK_GUIDE = mockPageTreeRow({
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
  address: `/${guideFaker.lorem.slug(1)}`,
  children: [MOCK_CHAPTER, MOCK_SECOND_CHAPTER],
});

const MOCK_VIEW_PROPS: TGuideBuilderViewProps = {
  tenantId: MOCK_TENANT_ID,
  guide: MOCK_GUIDE,
  chosenPageId: undefined,
  siteColorMode: COLOR_MODE.READER,
};

const render = customRender(GuideBuilderView, MOCK_VIEW_PROPS);

const findFrame = (title: string) =>
  screen.findByTitle(tPreview('frameTitle', { title }));

const setup = async (
  overrides: Parameters<typeof render>[0] = {},
  shownTitle = MOCK_GUIDE_PAGE_TITLE,
) => {
  render(overrides);
  await findFrame(shownTitle);
};

const sidebar = () =>
  within(screen.getByRole('region', { name: t('sidebar') }));

const previewCard = (title: string) =>
  within(screen.getByRole('region', { name: title }));

let restoreResizeObserver: () => void;

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  restoreResizeObserver();
});

describe(`<${GuideBuilderView.name}/>`, () => {
  describe('with no page chosen', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup();
    });

    it('heads the screen with the guide, its badge, status and address', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: MOCK_GUIDE_PAGE_TITLE,
      });
      const badge = screen.getByText(tTree('guide'));
      const address = screen.getByText(MOCK_GUIDE.address ?? '');
      const [changed] = screen.getAllByText(tEditor('status.CHANGED'));

      expect(heading).toBeVisible();
      expect(badge).toBeVisible();
      expect(address).toBeVisible();
      expect(changed).toBeVisible();
    });

    it('lists the guide, its chapters and their pages in site order', () => {
      const rows = sidebar()
        .getAllByRole('button')
        .map(({ textContent }) => textContent);
      const pageRow = sidebar().getByRole('button', {
        name: new RegExp(MOCK_SUB_PAGE_TITLE),
      });

      expect(rows).toEqual([
        expect.stringContaining(MOCK_GUIDE_PAGE_TITLE),
        expect.stringContaining(MOCK_CHAPTER_TITLE),
        expect.stringContaining(MOCK_SUB_PAGE_TITLE),
        expect.stringContaining(MOCK_SECOND_CHAPTER_TITLE),
      ]);
      expect(pageRow).toHaveTextContent(tEditor('status.DRAFT'));
    });

    it('marks and previews the top page', () => {
      const chosen = sidebar().getByRole('button', { current: true });
      const editPage = previewCard(MOCK_GUIDE_PAGE_TITLE).getByRole('link', {
        name: t('editPage'),
      });

      expect(chosen).toHaveTextContent(MOCK_GUIDE_PAGE_TITLE);
      expect(editPage).toHaveAttribute('href', MOCK_GUIDE.href);
    });

    it('previews a chosen page and keeps the choice in the address', async () => {
      const pageRow = sidebar().getByRole('button', {
        name: new RegExp(MOCK_SUB_PAGE_TITLE),
      });

      await user.click(pageRow);
      await findFrame(MOCK_SUB_PAGE_TITLE);
      const editPage = previewCard(MOCK_SUB_PAGE_TITLE).getByRole('link', {
        name: t('editPage'),
      });
      const chosenId = new URLSearchParams(window.location.search).get(
        GUIDE_SEARCH_PARAM.PAGE,
      );

      expect(editPage).toHaveAttribute('href', MOCK_PAGE.href);
      expect(chosenId).toBe(MOCK_PAGE.id);
      expect(resolveContentPreviewAction).toHaveBeenLastCalledWith({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_PAGE.id,
      });
    });
  });

  it.each([
    [
      'opens on the page the address names',
      MOCK_CHAPTER.id,
      MOCK_CHAPTER_TITLE,
    ],
    [
      'falls back to the top page for one outside the guide',
      guideFaker.string.uuid(),
      MOCK_GUIDE_PAGE_TITLE,
    ],
  ])('%s', async (_, chosenPageId, title) => {
    await setup({ chosenPageId }, title);

    const card = screen.getByRole('region', { name: title });

    expect(card).toBeVisible();
  });
});

describe(`<${GuideBuilderView.name}/> in a site with more than one language`, () => {
  const setupInLanguage = async (overrides = {}) => {
    renderInContentLanguage(
      <GuideBuilderView {...MOCK_VIEW_PROPS} />,
      mockContentLanguageState(overrides),
    );
    await findFrame(MOCK_GUIDE_PAGE_TITLE);
  };

  it('shows the chosen language in the header and keeps it on Edit page', async () => {
    await setupInLanguage({ current: LOCALE_ISO_CODES.NL });

    const switcher = screen.getByRole('button', {
      name: languageSwitcherName(LOCALE_ISO_CODES.NL),
    });
    const editPage = previewCard(MOCK_GUIDE_PAGE_TITLE).getByRole('link', {
      name: t('editPage'),
    });

    expect(switcher).toBeVisible();
    expect(editPage).toHaveAttribute(
      'href',
      `${MOCK_GUIDE.href}?${DUTCH_QUERY}`,
    );
  });

  it('warns while a kept language is chosen', async () => {
    await setupInLanguage(MOCK_KEPT_FRENCH);

    const notice = screen.getByText(keptLanguageTitle(LOCALE_ISO_CODES.FR));

    expect(notice).toBeVisible();
  });
});
