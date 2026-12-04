import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import {
  mockInPlaceActions,
  mockLandingPageDocument,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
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

import { PageEditorView } from './page-editor-view';

vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const tTabs = makeEnTranslator('viewTabs');
const tPageEditor = makeEnTranslator('pageEditor');
const tPreview = makeEnTranslator('contentPreview');
const MOCK_PAGE_TITLE = createMockFaker(84843).lorem.words(3);
const FRAME_NAME = tPreview('frameTitle', { title: MOCK_PAGE_TITLE });

let restoreResizeObserver: () => void;

const setup = async () => {
  renderInContentDocumentForm(
    <PageEditorView
      templateSections={undefined}
      hasTemplateHero={false}
      moduleUses={{}}
      siteColorMode={COLOR_MODE.READER}
      inPlaceActions={mockInPlaceActions()}
      pickerActions={mockModulePickerActions()}
    />,
    { document: mockLandingPageDocument({ title: MOCK_PAGE_TITLE }) },
  );
  await screen.findByTitle(FRAME_NAME);
};

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
});

afterEach(() => {
  restoreResizeObserver();
  vi.restoreAllMocks();
});

describe(`<${PageEditorView.name}/>`, () => {
  describe('below desktop width', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup();
    });

    it('offers Edit and Preview as tabs', async () => {
      const previewTab = screen.getByRole('tab', {
        name: tTabs('previewTab'),
      });

      await user.click(previewTab);

      expect(previewTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, String(true));
    });
  });

  describe('from desktop width', () => {
    beforeEach(async () => {
      stubLgUpWindow();
      await setup();
    });

    it('shows the form and the preview side by side, not as tab panels', () => {
      const preview = screen.getByRole('region', {
        name: tPreview('paneHeading'),
      });
      const sections = screen.getByRole('heading', {
        name: tPageEditor('sections'),
      });
      const tabPanels = screen.queryAllByRole('tabpanel');

      expect(sections).toBeInTheDocument();
      expect(preview).toBeInTheDocument();
      expect(tabPanels).toHaveLength(0);
    });
  });
});
