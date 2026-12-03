import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { COLOR_MODE } from '@shinefold/config';
import userEvent from '@testing-library/user-event';

import { PageEditorView } from './page-editor-view';

vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const tTabs = makeEnTranslator('viewTabs');
const tPageEditor = makeEnTranslator('pageEditor');
const tPreview = makeEnTranslator('contentPreview');
const MOCK_STAGE_SIZE = { width: 564, height: 300 };

let restoreResizeObserver: () => void;

const setup = () =>
  renderInContentDocumentForm(
    <PageEditorView
      templateSections={undefined}
      moduleUses={{}}
      siteColorMode={COLOR_MODE.READER}
    />,
    { document: mockLandingPageDocument() },
  );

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
  it('offers Edit and Preview as tabs below desktop width', async () => {
    const user = userEvent.setup();
    setup();
    const previewTab = screen.getByRole('tab', { name: tTabs('previewTab') });

    await user.click(previewTab);

    expect(previewTab).toHaveAttribute(ARIA_ATTRIBUTE.SELECTED, 'true');
    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(2);
  });

  describe('from desktop width', () => {
    beforeEach(() => {
      stubLgUpWindow();
    });

    it('shows the form and the preview side by side, not as tab panels', async () => {
      setup();

      const sections = screen.getByRole('heading', {
        name: tPageEditor('sections'),
      });
      const preview = await screen.findByRole('region', {
        name: tPreview('heading'),
      });

      expect(screen.queryAllByRole('tabpanel')).toHaveLength(0);
      expect(sections).toBeInTheDocument();
      expect(preview).toBeInTheDocument();
    });
  });
});
