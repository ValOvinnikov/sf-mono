import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  mockInPlaceActions,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, within } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { COLOR_MODE } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { TemplateEditorView } from './template-editor-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

type TTemplateEditorViewProps = ComponentProps<typeof TemplateEditorView>;

const templateFaker = createMockFaker(8487);
const t = makeEnTranslator('templateEditor');
const tPreview = makeEnTranslator('contentPreview');
const POST_TEMPLATE_TYPE = 'template_post';
const HOME_TEMPLATE_TYPE = 'template_home';
const POST_COUNT = 24;
const POST_HERO_COUNT = 3;
const SAMPLE_PAGE = {
  id: mockPageId(),
  type: 'page_post',
  title: templateFaker.lorem.words(3),
};
const TABS: TTemplateEditorViewProps['tabs'] = [
  { type: HOME_TEMPLATE_TYPE, href: `/${HOME_TEMPLATE_TYPE}` },
  { type: POST_TEMPLATE_TYPE, href: `/${POST_TEMPLATE_TYPE}` },
];
const CURRENT_TEMPLATE = {
  id: MOCK_CONTENT_DOCUMENT_ID,
  title: templateFaker.lorem.words(2),
  useCount: POST_COUNT,
  href: `/${MOCK_CONTENT_DOCUMENT_ID}`,
};
const OTHER_TEMPLATE = {
  id: mockPageId(),
  title: templateFaker.lorem.words(2),
  useCount: 1,
  href: `/${POST_TEMPLATE_TYPE}`,
};

const setup = async (templates: TTemplateEditorViewProps['templates']) => {
  renderInContentDocumentForm(
    <TemplateEditorView
      kind={POST_TEMPLATE_TYPE}
      tabs={TABS}
      templates={templates}
      samplePages={[SAMPLE_PAGE]}
      moduleUses={{}}
      siteColorMode={COLOR_MODE.READER}
      inPlaceActions={mockInPlaceActions()}
      pickerActions={mockModulePickerActions()}
    />,
    {
      document: {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: POST_TEMPLATE_TYPE,
        title: CURRENT_TEMPLATE.title,
        modules: [],
      },
    },
  );
  await screen.findByTitle(
    tPreview('frameTitle', { title: SAMPLE_PAGE.title }),
  );
};

let restoreResizeObserver: () => void;

beforeEach(() => {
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
  describe('with one template of the kind', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup([CURRENT_TEMPLATE]);
    });

    it('shows one tab per kind, marking the open one', () => {
      const tabList = screen.getByRole('navigation', { name: t('tabsLabel') });
      const currentTab = within(tabList).getByRole('link', { current: true });
      const tabNames = within(tabList)
        .getAllByRole('link')
        .map(({ textContent }) => textContent);

      expect(tabNames).toEqual([
        t(`kinds.${HOME_TEMPLATE_TYPE}.name`),
        t(`kinds.${POST_TEMPLATE_TYPE}.name`),
      ]);
      expect(currentTab).toHaveTextContent(
        t(`kinds.${POST_TEMPLATE_TYPE}.name`),
      );
    });

    it('reads how many posts use the blog post template', () => {
      const usedBy = screen.getByText(`Used by ${POST_COUNT} posts`);

      expect(usedBy).toBeInTheDocument();
    });

    it('offers only the heroes when a hero is chosen for a kind with none', async () => {
      const chooseHero = screen.getByRole('button', { name: t('chooseHero') });

      await user.click(chooseHero);
      const picker = await screen.findByRole('dialog');
      const tiles = within(picker).getAllByRole('radio');

      expect(tiles).toHaveLength(POST_HERO_COUNT);
    });

    it('previews a sample post of the kind', () => {
      const heading = screen.getByRole('heading', {
        name: t('previewHeading', {
          kind: t(`kinds.${POST_TEMPLATE_TYPE}.one`),
        }),
      });

      expect(heading).toBeInTheDocument();
    });

    it('offers no choice of template', () => {
      const choice = screen.queryByRole('combobox', { name: t('template') });

      expect(choice).not.toBeInTheDocument();
    });
  });

  it('offers a choice between two templates of one kind', async () => {
    await setup([CURRENT_TEMPLATE, OTHER_TEMPLATE]);
    const choice = screen.getByRole('combobox', { name: t('template') });

    expect(choice).toBeInTheDocument();
  });
});
