import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockUsePages } from '@platform/testing/content-editor/module-row-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { COLOR_MODE } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ModulePreview } from './module-preview';

vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const t = makeEnTranslator('moduleEditor');
const tPreview = makeEnTranslator('contentPreview');
const [MOCK_FIRST_PAGE, MOCK_SECOND_PAGE] = mockUsePages(2);

const setup = (pages = [MOCK_FIRST_PAGE!, MOCK_SECOND_PAGE!]) =>
  renderInContentDocumentForm(
    <ModulePreview
      tenantId={MOCK_TENANT_ID}
      moduleId={MOCK_CONTENT_DOCUMENT_ID}
      pages={pages}
      siteColorMode={COLOR_MODE.READER}
    />,
  );

const frameOf = (title: string) =>
  screen.findByTitle(tPreview('frameTitle', { title }));

let restoreResizeObserver: () => void;

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
});

afterEach(() => {
  restoreResizeObserver();
});

describe(`<${ModulePreview.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  it('says when no page uses the module yet', () => {
    setup([]);
    const note = screen.getByText(t('notUsedYet'));

    expect(note).toBeVisible();
    expect(resolveContentPreviewAction).not.toHaveBeenCalled();
  });

  describe('used on two pages', () => {
    beforeEach(async () => {
      setup();
      await frameOf(MOCK_FIRST_PAGE!.title!);
    });

    it('previews the module on its first page', async () => {
      const frame = screen.getByTitle(
        tPreview('frameTitle', { title: MOCK_FIRST_PAGE!.title! }),
      );

      expect(frame).toBeVisible();
      expect(resolveContentPreviewAction).toHaveBeenCalledWith(
        expect.objectContaining({ documentId: MOCK_FIRST_PAGE!.id }),
      );
    });

    it('previews it on another page once chosen', async () => {
      const select = screen.getByRole('combobox', {
        name: `${t('previewOn')} ${MOCK_FIRST_PAGE!.title}`,
      });

      await user.click(select);
      const option = await screen.findByRole('option', {
        name: MOCK_SECOND_PAGE!.title!,
      });
      await user.click(option);

      const frame = await frameOf(MOCK_SECOND_PAGE!.title!);
      expect(frame).toBeVisible();
      expect(resolveContentPreviewAction).toHaveBeenLastCalledWith(
        expect.objectContaining({ documentId: MOCK_SECOND_PAGE!.id }),
      );
    });
  });
});
