import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import {
  CONTENT_SECTION,
  TEMPLATE_USED_BY_TEST_ID,
} from '@platform/constants/content-editor';
import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
  PARITY_GEOMETRY_PROPERTIES,
} from '@platform/constants/parity';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { PREVIEW_PAGE_CHOICE_TEST_ID } from '@platform/constants/preview-page-choice';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { TEMPLATE_EDITOR_BOARD_PARITY_NAME as NAME } from '@platform/constants/template-parity';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { mockContentEditorViewProps } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  mockInPlaceActions,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE } from '@platform/testing/content-editor/template-board-fixtures';
import {
  MOCK_TEMPLATE_EDITOR_BOARD_DOCUMENT,
  MOCK_TEMPLATE_EDITOR_BOARD_HERO,
  MOCK_TEMPLATE_EDITOR_BOARD_PAGES,
} from '@platform/testing/content-editor/template-editor-board-fixtures';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { COLOR_MODE } from '@shinefold/config';
import { page } from 'vitest/browser';

import { TemplateEditorView } from './template-editor-view';

vi.mock('@platform/server/content/media/get-field-images-action', () => ({}));
vi.mock('@platform/server/content/media/list-media-action', () => ({}));
vi.mock(
  '@platform/server/content/list-reference-candidates-action',
  () => ({}),
);
vi.mock('@platform/server/content/list-saved-links-action', () => ({}));
vi.mock(
  '@platform/server/content/media/record-media-upload-action',
  () => ({}),
);
vi.mock('@platform/server/content/resolve-rich-text-links-action', () => ({}));
vi.mock(
  '@platform/server/content/save-pasted-rich-text-links-action',
  () => ({}),
);
vi.mock('@platform/server/content/save-rich-text-link-action', () => ({}));
vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const t = makeEnTranslator('templateEditor');
const tTabs = makeEnTranslator('viewTabs');
const tModel = makeEnTranslator('contentModel');
const tSection = makeEnTranslator(
  `contentEditor.sections.${CONTENT_SECTION.TEMPLATES}`,
);
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.TEMPLATE_EDITOR];
const VIEW_PROPS = mockContentEditorViewProps();
const {
  document: { _type: TEMPLATE_TYPE },
} = MOCK_TEMPLATE_EDITOR_BOARD_DOCUMENT;
const KIND = PAGE_TEMPLATE_TYPE;
const BELOW_HEADER_PROPERTIES = ['top'] as const;
const LIST_ROW_PROPERTIES = [
  ...BELOW_HEADER_PROPERTIES,
  'height',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
] as const;

const renderTemplateEditor = (device: TPreviewDevice) =>
  renderScreen(
    <ContentEditorView
      {...VIEW_PROPS}
      loaded={MOCK_TEMPLATE_EDITOR_BOARD_DOCUMENT}
      setup={{
        ...VIEW_PROPS.setup,
        references: mockContentReferences({
          [MOCK_TEMPLATE_EDITOR_BOARD_HERO.id]: MOCK_TEMPLATE_EDITOR_BOARD_HERO,
        }),
      }}
      links={{
        ...VIEW_PROPS.links,
        back: { href: VIEW_PROPS.links.list, label: tSection('name') },
        heading: {
          badge: t('template'),
          description: t('headingDescription', {
            count: MOCK_TEMPLATE_EDITOR_BOARD_PAGES.length,
            kind: t(`kinds.${KIND}.one`),
            kindPlural: t(`kinds.${KIND}.other`),
          }),
        },
      }}
      hasPreviewPane={true}
    >
      <TemplateEditorView
        kind={KIND}
        pages={MOCK_TEMPLATE_EDITOR_BOARD_PAGES}
        siteColorMode={COLOR_MODE.READER}
        sections={{
          moduleUses: {},
          inPlaceActions: mockInPlaceActions(),
          pickerActions: mockModulePickerActions(),
        }}
      />
    </ContentEditorView>,
    device,
  );

beforeEach(() => {
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
});

describe(`<${TemplateEditorView.name}/> against the TemplateEditor board`, () => {
  it('matches the board at the desktop width', async () => {
    await renderTemplateEditor(PREVIEW_DEVICE.DESKTOP);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.PAGE_TITLE,
          locator: page.getByRole('heading', {
            level: 1,
            name: MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE,
          }),
          skipped: BELOW_HEADER_PROPERTIES,
        },
        {
          name: NAME.NAME_FIELD,
          locator: page.getByRole('textbox', {
            name: tModel(`${TEMPLATE_TYPE}.fields.title.label`),
          }),
          skipped: BELOW_HEADER_PROPERTIES,
        },
        {
          name: NAME.USED_BY,
          locator: page.getByTestId(TEMPLATE_USED_BY_TEST_ID),
          skipped: BELOW_HEADER_PROPERTIES,
        },
        {
          name: NAME.HERO_ROW,
          locator: page
            .getByRole('listitem')
            .filter({ hasText: MOCK_TEMPLATE_EDITOR_BOARD_HERO.title }),
          skipped: LIST_ROW_PROPERTIES,
        },
        {
          name: NAME.PREVIEW_WITH,
          locator: page.getByTestId(PREVIEW_PAGE_CHOICE_TEST_ID),
          skipped: PARITY_GEOMETRY_PROPERTIES,
        },
        {
          name: NAME.PREVIEW_NOTE,
          locator: page.getByText(
            t('dimmedNote', { kind: t(`kinds.${KIND}.one`) }),
          ),
          skipped: PARITY_GEOMETRY_PROPERTIES,
        },
      ],
    });
  });

  it('offers the preview as a tab on a phone', async () => {
    await renderTemplateEditor(PREVIEW_DEVICE.PHONE);

    await expect
      .element(page.getByRole('tab', { name: tTabs('previewTab') }))
      .toBeVisible();
  });
});
