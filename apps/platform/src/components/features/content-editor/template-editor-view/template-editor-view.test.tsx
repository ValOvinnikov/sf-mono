import {
  TEMPLATE_USED_BY_TEST_ID,
  USED_ON_SHOWN_TITLES,
} from '@platform/constants/content-editor';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_HERO_MODULE_TYPE,
  mockCtaModuleDocument,
  mockInPlaceActions,
  mockModulePickerActions,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderAsViewer } from '@platform/testing/content-editor/render-as-viewer';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockTemplatePages } from '@platform/testing/content-editor/template-editor-fixtures';
import {
  renderWithIntl,
  screen,
  within,
} from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { COLOR_MODE } from '@shinefold/config';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import type { TTemplatePage } from './template-editor-types';
import { TemplateEditorView } from './template-editor-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/resolve-content-preview-action');

const templateFaker = createMockFaker(8487);
const t = makeEnTranslator('templateEditor');
const tList = makeEnTranslator('templateList');
const tPreview = makeEnTranslator('contentPreview');
const tSortable = makeEnTranslator('sortableListField');
const tSections = makeEnTranslator('moduleSectionsField');
const tModel = makeEnTranslator('contentModel');
const MOCK_READ_ONLY_NOTICE_ID = templateFaker.string.alphanumeric(8);
const MOCK_TEMPLATE_NAME = templateFaker.lorem.words(2);
const PAGE_HERO_TYPE_COUNT = 3;
const NAMED_PAST_LIMIT_COUNT = USED_ON_SHOWN_TITLES - 1;
const MOCK_MORE_PAGE_COUNT = 2;
const [MOCK_FIRST_PAGE, MOCK_SECOND_PAGE] = mockTemplatePages(2);
const MOCK_MANY_PAGES = mockTemplatePages(
  NAMED_PAST_LIMIT_COUNT + MOCK_MORE_PAGE_COUNT,
);
const MOCK_LIMIT_PAGES = mockTemplatePages(USED_ON_SHOWN_TITLES);
const MOCK_HERO_TITLE = templateFaker.lorem.words(2);
const MOCK_HERO = mockReferenceCandidate({
  type: MOCK_HERO_MODULE_TYPE,
  title: MOCK_HERO_TITLE,
});
const MOCK_HERO_DOCUMENT = mockCtaModuleDocument({
  _id: MOCK_HERO.id,
  _type: MOCK_HERO_MODULE_TYPE,
  title: MOCK_HERO_TITLE,
});

const frameOf = ({ title }: TTemplatePage) =>
  screen.findByTitle(tPreview('frameTitle', { title: title! }));

let inPlace: ReturnType<typeof mockInPlaceActions>;

const setup = ({
  pages = [MOCK_FIRST_PAGE!],
  hero,
  isEditor = false,
}: {
  pages?: TTemplatePage[];
  hero?: TContentValue;
  isEditor?: boolean;
} = {}) => {
  const form = inContentDocumentForm(
    <TemplateEditorView
      kind={PAGE_TEMPLATE_TYPE}
      pages={pages}
      siteColorMode={COLOR_MODE.READER}
      sections={{
        moduleUses: {},
        inPlaceActions: inPlace,
        pickerActions: mockModulePickerActions(),
      }}
    />,
    {
      document: {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: PAGE_TEMPLATE_TYPE,
        title: MOCK_TEMPLATE_NAME,
        hero,
        modules: [],
      },
      references: mockContentReferences({ [MOCK_HERO.id]: MOCK_HERO }),
      readOnlyNoticeId: isEditor ? MOCK_READ_ONLY_NOTICE_ID : undefined,
    },
  );
  if (isEditor) {
    renderAsViewer(form);
  } else {
    renderWithIntl(form);
  }
};

const usedBy = () => screen.getByTestId(TEMPLATE_USED_BY_TEST_ID);

let restoreResizeObserver: () => void;
let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  inPlace = mockInPlaceActions(MOCK_HERO_DOCUMENT);
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
  stubLgUpWindow();
});

afterEach(() => {
  restoreResizeObserver();
  vi.restoreAllMocks();
});

describe(`<${TemplateEditorView.name}/>`, () => {
  describe('used by one page, with no hero', () => {
    beforeEach(async () => {
      setup();
      await frameOf(MOCK_FIRST_PAGE!);
    });

    it('edits the template’s name', () => {
      const name = screen.getByRole('textbox', {
        name: tModel(`${PAGE_TEMPLATE_TYPE}.fields.title.label`),
      });

      expect(name).toHaveValue(MOCK_TEMPLATE_NAME);
    });

    it('links the page that uses it to its editor', () => {
      const link = within(usedBy()).getByRole('link', {
        name: MOCK_FIRST_PAGE!.title!,
      });

      expect(link).toHaveAttribute('href', MOCK_FIRST_PAGE!.href);
    });

    it('previews that page with no choice of another', () => {
      const choice = screen.queryByRole('combobox');

      expect(choice).not.toBeInTheDocument();
    });

    it('offers only the heroes when a hero is chosen for a kind with none', async () => {
      const chooseHero = screen.getByRole('button', { name: t('chooseHero') });

      await user.click(chooseHero);
      const picker = await screen.findByRole('dialog');
      const tiles = within(picker).getAllByRole('radio');

      expect(tiles).toHaveLength(PAGE_HERO_TYPE_COUNT);
    });

    it('lets the owner add a section', () => {
      const addSection = screen.getByRole('button', { name: tSections('add') });

      expect(addSection).toBeInTheDocument();
    });
  });

  it('names every page up to three', async () => {
    setup({ pages: MOCK_LIMIT_PAGES });
    await frameOf(MOCK_LIMIT_PAGES[0]!);
    const links = within(usedBy()).getAllByRole('link');

    expect(links).toHaveLength(USED_ON_SHOWN_TITLES);
  });

  it('past three pages, names two and counts the rest', async () => {
    setup({ pages: MOCK_MANY_PAGES });
    await frameOf(MOCK_MANY_PAGES[0]!);
    const links = within(usedBy()).getAllByRole('link');

    expect(links).toHaveLength(NAMED_PAST_LIMIT_COUNT);
    expect(usedBy()).toHaveTextContent(
      t('morePages', { count: MOCK_MORE_PAGE_COUNT }),
    );
  });

  it('previews another page that uses it once chosen', async () => {
    setup({ pages: [MOCK_FIRST_PAGE!, MOCK_SECOND_PAGE!] });
    await frameOf(MOCK_FIRST_PAGE!);
    const choice = screen.getByRole('combobox', {
      name: `${t('previewWith')} ${MOCK_FIRST_PAGE!.title}`,
    });

    await user.click(choice);
    const option = await screen.findByRole('option', {
      name: MOCK_SECOND_PAGE!.title!,
    });
    await user.click(option);

    expect(await frameOf(MOCK_SECOND_PAGE!)).toBeVisible();
  });

  describe('used by no page', () => {
    beforeEach(() => {
      setup({ pages: [] });
    });

    it('says no page uses it yet', () => {
      const note = screen.getByText(t('noPage'));

      expect(note).toBeVisible();
      expect(usedBy()).toHaveTextContent(tList('notUsed'));
    });
  });

  describe('with a hero', () => {
    beforeEach(async () => {
      setup({ hero: mockReference(MOCK_HERO.id) });
      await frameOf(MOCK_FIRST_PAGE!);
      const editHero = screen.getByRole('button', {
        name: tSortable('editItem', { title: MOCK_HERO_TITLE }),
      });
      await user.click(editHero);
    });

    it('opens the hero in place', () => {
      expect(inPlace.loadDocument).toHaveBeenCalledWith(MOCK_HERO.id);
    });

    it('removes the hero, offering to choose one again', async () => {
      const removeHero = screen.getByRole('button', { name: t('removeHero') });

      await user.click(removeHero);
      const chooseHero = await screen.findByRole('button', {
        name: t('chooseHero'),
      });

      expect(chooseHero).toBeInTheDocument();
    });
  });

  describe('for an editor', () => {
    beforeEach(async () => {
      setup({ hero: mockReference(MOCK_HERO.id), isEditor: true });
      await frameOf(MOCK_FIRST_PAGE!);
    });

    it('lists the hero without a way to open it', () => {
      const hero = screen.getByText(MOCK_HERO_TITLE);
      const editHero = screen.queryByRole('button', {
        name: tSortable('editItem', { title: MOCK_HERO_TITLE }),
      });

      expect(hero).toBeInTheDocument();
      expect(editHero).not.toBeInTheDocument();
    });

    it('offers no section to add', () => {
      const addSection = screen.queryByRole('button', {
        name: tSections('add'),
      });

      expect(addSection).not.toBeInTheDocument();
    });
  });
});
