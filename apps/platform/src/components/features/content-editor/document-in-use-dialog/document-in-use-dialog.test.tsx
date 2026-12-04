import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import { usePathname } from '@platform/i18n/base-navigation';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_BIO_FIELD,
  MOCK_REFERRER_ID,
  MOCK_REFERRER_NAME,
  mockDocumentInUsePlace,
} from '@platform/testing/content-editor/document-in-use-fixtures';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import { customRender, screen, waitFor } from '@platform/testing/custom-render';
import {
  contentEditorRoutes,
  contentFieldHref,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createTranslator } from 'next-intl';

import { DocumentInUseDialog } from './document-in-use-dialog';

vi.mock('@platform/i18n/base-navigation');

const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const IN_USE = messages.contentEditor.inUse;
const SITE_SETTINGS_TYPE = 'settings_site';

const MOCK_DIALOG_NAME = t('contentEditor.inUse.title', {
  title: MOCK_LINK_TITLE,
});
const MOCK_PLACE_NAME = t('contentEditor.inUse.place', {
  where: MOCK_REFERRER_NAME,
  field: messages.contentModel.person.fields.bio.label,
});
const MOCK_PLACE_HREF = contentFieldHref(
  contentEditorRoutes.dashboardContentDocument(
    CONTENT_SECTION.PEOPLE,
    MOCK_REFERRER_ID,
  ),
  MOCK_BIO_FIELD,
);

const renderDialog = customRender(DocumentInUseDialog, {
  title: MOCK_LINK_TITLE,
  action: DOCUMENT_IN_USE_ACTION.DELETE,
  places: [mockDocumentInUsePlace()],
  onClose: vi.fn(),
});

describe(`<${DocumentInUseDialog.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    vi.mocked(usePathname).mockReturnValue(
      contentEditorRoutes.dashboardContentDocument(
        CONTENT_SECTION.LINKS,
        MOCK_LINK_TITLE,
      ),
    );
  });

  it('names the document and links each place to its field', () => {
    renderDialog();

    const dialog = screen.getByRole('alertdialog', { name: MOCK_DIALOG_NAME });
    const place = screen.getByRole('link', { name: MOCK_PLACE_NAME });

    expect(dialog).toHaveAccessibleDescription(IN_USE.description.DELETE);
    expect(place).toHaveAttribute('href', MOCK_PLACE_HREF);
  });

  it('uses the unpublish wording', () => {
    renderDialog({ action: DOCUMENT_IN_USE_ACTION.UNPUBLISH });

    const dialog = screen.getByRole('alertdialog');

    expect(dialog).toHaveAccessibleDescription(IN_USE.description.UNPUBLISH);
  });

  it('names a settings document by its kind, as text when no editor opens it', () => {
    renderDialog({
      places: [
        mockDocumentInUsePlace({
          type: SITE_SETTINGS_TYPE,
          section: undefined,
          fieldCopyKey: undefined,
        }),
      ],
    });

    const where = screen.getByText(messages.contentModel.settings_site.title);
    const link = screen.queryByRole('link');

    expect(where).toBeVisible();
    expect(link).not.toBeInTheDocument();
  });

  it('takes focus and closes with Close or Escape', async () => {
    const onClose = vi.fn();
    renderDialog({ onClose });

    const place = screen.getByRole('link', { name: MOCK_PLACE_NAME });
    const close = screen.getByRole('button', { name: IN_USE.close });
    await waitFor(() => {
      expect(place).toHaveFocus();
    });
    await user.keyboard('{Escape}');
    await user.click(close);

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('stays closed with no places', () => {
    renderDialog({ places: [] });

    const dialog = screen.queryByRole('alertdialog');

    expect(dialog).not.toBeInTheDocument();
  });
});
