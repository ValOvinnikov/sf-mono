import { DEVICE_FRAME_TEST_ID } from '@platform/constants/device-frame';
import { DRAFT_PREVIEW_REFUSAL } from '@platform/constants/draft-preview';
import {
  PREVIEW_DEVICE,
  PREVIEW_DEVICE_WIDTH,
} from '@platform/constants/preview';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { adminRoutes } from '@platform/utils/routes/routes';
import { COLOR_MODE, type TColorMode } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentPreviewPane } from './content-preview-pane';
import { PreviewBasePathContext } from './preview-base-path-context';

vi.mock('@platform/server/content/resolve-content-preview-action');

const paneFaker = createMockFaker(84842);

const t = makeEnTranslator('contentPreview');
const tDevice = makeEnTranslator('devicePreview');
const tMode = makeEnTranslator('previewModeControl');
const tRefusal = makeEnTranslator('draftPreview');
const MOCK_PAGE_TITLE = paneFaker.lorem.words(3);
const MOCK_PREVIEW = mockReadyDraftPreview();
const FRAME_NAME = t('frameTitle', { title: MOCK_PAGE_TITLE });
const OPEN_IN_NEW_TAB_NAME = { name: t('openInNewTab') };

let restoreResizeObserver: () => void;

type TSetupOptions = {
  siteColorMode?: TColorMode;
  previewBasePath?: string;
};

const setup = ({
  siteColorMode = COLOR_MODE.READER,
  previewBasePath,
}: TSetupOptions = {}) =>
  renderWithIntl(
    <PreviewBasePathContext value={previewBasePath}>
      <ContentPreviewPane
        tenantId={MOCK_TENANT_ID}
        documentId={MOCK_CONTENT_DOCUMENT_ID}
        pageTitle={MOCK_PAGE_TITLE}
        siteColorMode={siteColorMode}
      />
    </PreviewBasePathContext>,
  );

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(MOCK_PREVIEW);
});

afterEach(() => {
  restoreResizeObserver();
});

describe(`<${ContentPreviewPane.name}/>`, () => {
  describe('on a site whose readers choose their colours', () => {
    let user: UserEvent;
    let frame: HTMLElement;

    beforeEach(async () => {
      user = userEvent.setup();
      setup();
      frame = await screen.findByTitle(FRAME_NAME);
    });

    it('frames the page on the real site at its freshly signed draft address', () => {
      expect(resolveContentPreviewAction).toHaveBeenCalledWith({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
      });
      expect(frame).toHaveAttribute('src', MOCK_PREVIEW.frameUrl);
    });

    it('names the preview as the draft and says when readers see it', () => {
      const heading = screen.getByRole('heading', {
        level: 2,
        name: t('paneHeading'),
      });
      const note = screen.getByText(t('note'));

      expect(heading).toBeVisible();
      expect(note).toBeVisible();
    });

    it('offers Desktop and Phone, not Tablet', () => {
      const desktop = screen.queryByRole('button', {
        name: tDevice('deviceDesktop'),
      });
      const tablet = screen.queryByRole('button', {
        name: tDevice('deviceTablet'),
      });

      expect(desktop).toBeInTheDocument();
      expect(tablet).not.toBeInTheDocument();
    });

    it('narrows the frame to a phone', async () => {
      const phone = screen.getByRole('button', {
        name: tDevice('devicePhone'),
      });
      const content = screen.getByTestId(DEVICE_FRAME_TEST_ID.CONTENT);

      await user.click(phone);

      expect(content).toHaveStyle({
        width: `${PREVIEW_DEVICE_WIDTH[PREVIEW_DEVICE.PHONE]}px`,
      });
    });

    it('offers Light and Dark', () => {
      const light = screen.queryByRole('button', { name: tMode('modeLight') });
      const dark = screen.queryByRole('button', { name: tMode('modeDark') });

      expect(light).toBeInTheDocument();
      expect(dark).toBeInTheDocument();
    });
  });

  it('offers only Light on a site fixed to light', async () => {
    setup({ siteColorMode: COLOR_MODE.LIGHT });
    await screen.findByTitle(FRAME_NAME);

    const dark = screen.queryByRole('button', { name: tMode('modeDark') });

    expect(dark).not.toBeInTheDocument();
  });

  it('shows why a page cannot be previewed, with no frame', async () => {
    vi.mocked(resolveContentPreviewAction).mockResolvedValueOnce({
      isReady: false,
      refusal: DRAFT_PREVIEW_REFUSAL.LANGUAGE_OFF,
    });
    setup();

    const message = await screen.findByText(tRefusal('refusalLanguageOff'));
    const frame = screen.queryByTitle(FRAME_NAME);

    expect(message).toBeVisible();
    expect(frame).not.toBeInTheDocument();
  });

  it('opens the framed page’s preview in a new tab from its header', async () => {
    setup({ previewBasePath: adminRoutes.dashboardDraftPreviews() });
    await screen.findByTitle(FRAME_NAME);

    const link = screen.getByRole('link', OPEN_IN_NEW_TAB_NAME);

    expect(link).toHaveAttribute(
      'href',
      adminRoutes.draftPreview(
        adminRoutes.dashboardDraftPreviews(),
        MOCK_CONTENT_DOCUMENT_ID,
      ),
    );
  });

  it('offers no new-tab link without a preview address', async () => {
    setup();
    await screen.findByTitle(FRAME_NAME);

    const link = screen.queryByRole('link', OPEN_IN_NEW_TAB_NAME);

    expect(link).not.toBeInTheDocument();
  });
});
