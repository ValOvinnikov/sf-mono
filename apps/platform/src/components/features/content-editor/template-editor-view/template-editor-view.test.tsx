import { ARIA_CURRENT } from '@platform/constants/aria-current';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_HERO_MODULE_TYPE,
  mockCtaModuleDocument,
  mockInPlaceActions,
  mockModulePickerActions,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderAsViewer } from '@platform/testing/content-editor/render-as-viewer';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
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
import type { ComponentProps } from 'react';

import { TemplateEditorView } from './template-editor-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/resolve-content-preview-action');

type TTemplateEditorViewProps = ComponentProps<typeof TemplateEditorView>;

const templateFaker = createMockFaker(8487);
const t = makeEnTranslator('templateEditor');
const tPreview = makeEnTranslator('contentPreview');
const tList = makeEnTranslator('sortableListField');
const tSections = makeEnTranslator('moduleSectionsField');
const MOCK_READ_ONLY_NOTICE_ID = templateFaker.string.alphanumeric(8);
const MOCK_POST_TEMPLATE_TYPE = 'template_post';
const MOCK_HOME_TEMPLATE_TYPE = 'template_home';
const MOCK_POST_COUNT = 24;
const POST_HERO_TYPE_COUNT = 3;
const MOCK_SAMPLE_PAGE = {
  id: mockPageId(),
  type: 'page_post',
  title: templateFaker.lorem.words(3),
};
const MOCK_TABS: TTemplateEditorViewProps['tabs'] = [
  { type: MOCK_HOME_TEMPLATE_TYPE, href: `/${MOCK_HOME_TEMPLATE_TYPE}` },
  { type: MOCK_POST_TEMPLATE_TYPE, href: `/${MOCK_POST_TEMPLATE_TYPE}` },
];
const MOCK_CURRENT_TEMPLATE = {
  id: MOCK_CONTENT_DOCUMENT_ID,
  title: templateFaker.lorem.words(2),
  useCount: MOCK_POST_COUNT,
  href: `/${MOCK_CONTENT_DOCUMENT_ID}`,
};
const MOCK_OTHER_TEMPLATE = {
  id: mockPageId(),
  title: templateFaker.lorem.words(2),
  useCount: 1,
  href: `/${MOCK_POST_TEMPLATE_TYPE}`,
};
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
const FRAME_NAME = tPreview('frameTitle', { title: MOCK_SAMPLE_PAGE.title });

let inPlace: ReturnType<typeof mockInPlaceActions>;

const setup = async ({
  templates = [MOCK_CURRENT_TEMPLATE],
  hero,
  isEditor = false,
}: {
  templates?: TTemplateEditorViewProps['templates'];
  hero?: TContentValue;
  isEditor?: boolean;
} = {}) => {
  const form = inContentDocumentForm(
    <TemplateEditorView
      kind={MOCK_POST_TEMPLATE_TYPE}
      tabs={MOCK_TABS}
      templates={templates}
      preview={{
        samplePages: [MOCK_SAMPLE_PAGE],
        siteColorMode: COLOR_MODE.READER,
      }}
      sections={{
        moduleUses: {},
        inPlaceActions: inPlace,
        pickerActions: mockModulePickerActions(),
      }}
    />,
    {
      document: {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: MOCK_POST_TEMPLATE_TYPE,
        title: MOCK_CURRENT_TEMPLATE.title,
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
  await screen.findByTitle(FRAME_NAME);
};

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
  describe('with one template of the kind and no hero', () => {
    beforeEach(async () => {
      await setup();
    });

    it('shows one tab per kind, marking the open one', () => {
      const tabList = screen.getByRole('navigation', { name: t('tabsLabel') });
      const currentTab = within(tabList).getByRole('link', {
        current: ARIA_CURRENT.PAGE,
      });
      const tabNames = within(tabList)
        .getAllByRole('link')
        .map(({ textContent }) => textContent);

      expect(tabNames).toEqual([
        t(`kinds.${MOCK_HOME_TEMPLATE_TYPE}.name`),
        t(`kinds.${MOCK_POST_TEMPLATE_TYPE}.name`),
      ]);
      expect(currentTab).toHaveTextContent(
        t(`kinds.${MOCK_POST_TEMPLATE_TYPE}.name`),
      );
    });

    it('reads how many posts use the blog post template', () => {
      const usedBy = screen.getByText(`Used by ${MOCK_POST_COUNT} posts`);

      expect(usedBy).toBeInTheDocument();
    });

    it('offers only the heroes when a hero is chosen for a kind with none', async () => {
      const chooseHero = screen.getByRole('button', { name: t('chooseHero') });

      await user.click(chooseHero);
      const picker = await screen.findByRole('dialog');
      const tiles = within(picker).getAllByRole('radio');

      expect(tiles).toHaveLength(POST_HERO_TYPE_COUNT);
    });

    it('previews a sample post of the kind', () => {
      const heading = screen.getByRole('heading', {
        name: t('previewHeading', {
          kind: t(`kinds.${MOCK_POST_TEMPLATE_TYPE}.one`),
        }),
      });

      expect(heading).toBeInTheDocument();
    });

    it('offers no choice of template', () => {
      const choice = screen.queryByRole('combobox', { name: t('template') });

      expect(choice).not.toBeInTheDocument();
    });
  });

  describe('with a hero', () => {
    beforeEach(async () => {
      await setup({ hero: mockReference(MOCK_HERO.id) });
      const editHero = screen.getByRole('button', {
        name: tList('editItem', { title: MOCK_HERO_TITLE }),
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

  it('offers a choice between two templates of one kind', async () => {
    await setup({ templates: [MOCK_CURRENT_TEMPLATE, MOCK_OTHER_TEMPLATE] });
    const choice = screen.getByRole('combobox', { name: t('template') });

    expect(choice).toBeInTheDocument();
  });

  describe('for an editor', () => {
    beforeEach(async () => {
      await setup({ hero: mockReference(MOCK_HERO.id), isEditor: true });
    });

    it('lists the hero without a way to open it', () => {
      const hero = screen.getByText(MOCK_HERO_TITLE);
      const editHero = screen.queryByRole('button', {
        name: tList('editItem', { title: MOCK_HERO_TITLE }),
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

  it('lets the owner add a section', async () => {
    await setup();
    const addSection = screen.getByRole('button', { name: tSections('add') });

    expect(addSection).toBeInTheDocument();
  });
});
