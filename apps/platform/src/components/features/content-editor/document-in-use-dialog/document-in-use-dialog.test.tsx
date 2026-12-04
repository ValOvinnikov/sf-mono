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
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  contentEditorRoutes,
  contentFieldHref,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { type ComponentProps, useState } from 'react';
import type { Mock } from 'vitest';

import { DocumentInUseDialog } from './document-in-use-dialog';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('contentEditor.inUse');
const IN_USE = messages.contentEditor.inUse;
const SITE_SETTINGS_TYPE = 'settings_site';

const MOCK_RETURN_FOCUS_ID = 'more-actions-trigger';
const MOCK_RETURN_FOCUS_LABEL = 'More actions';

const MOCK_DIALOG_NAME = t('title', {
  title: MOCK_LINK_TITLE,
});
const MOCK_PLACE_NAME = t('place', {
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

const DocumentInUseDialogHarness = ({
  places: initialPlaces,
  onClose,
  ...props
}: ComponentProps<typeof DocumentInUseDialog>) => {
  const [places, setPlaces] = useState(initialPlaces);

  return (
    <>
      <button type="button" id={MOCK_RETURN_FOCUS_ID}>
        {MOCK_RETURN_FOCUS_LABEL}
      </button>
      <DocumentInUseDialog
        {...props}
        places={places}
        onClose={() => {
          setPlaces([]);
          onClose();
        }}
      />
    </>
  );
};

const waitForDialogToClose = () =>
  waitFor(() => {
    const dialog = screen.queryByRole('alertdialog');
    expect(dialog).not.toBeInTheDocument();
  });

const renderDialog = customRender(DocumentInUseDialogHarness, {
  title: MOCK_LINK_TITLE,
  action: DOCUMENT_IN_USE_ACTION.DELETE,
  places: [mockDocumentInUsePlace()],
  returnFocusId: MOCK_RETURN_FOCUS_ID,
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

  describe('with a place', () => {
    let onClose: Mock;
    let place: HTMLElement;

    beforeEach(() => {
      onClose = vi.fn();
      renderDialog({ onClose });
      place = screen.getByRole('link', { name: MOCK_PLACE_NAME });
    });

    it('names the document and links each place to its field', () => {
      const dialog = screen.getByRole('alertdialog', {
        name: MOCK_DIALOG_NAME,
      });

      expect(dialog).toHaveAccessibleDescription(IN_USE.description.DELETE);
      expect(place).toHaveAttribute('href', MOCK_PLACE_HREF);
    });

    it('takes focus, then hands it back to the menu button on Escape', async () => {
      await waitFor(() => {
        expect(place).toHaveFocus();
      });
      await user.keyboard('{Escape}');
      const trigger = await screen.findByRole('button', {
        name: MOCK_RETURN_FOCUS_LABEL,
      });

      await waitFor(() => {
        expect(trigger).toHaveFocus();
      });
    });

    it('closes with Close', async () => {
      const close = screen.getByRole('button', { name: IN_USE.close });
      await user.click(close);

      expect(onClose).toHaveBeenCalledOnce();
      await waitForDialogToClose();
    });

    it('closes when a place link is followed', async () => {
      await user.click(place);

      expect(onClose).toHaveBeenCalledOnce();
      await waitForDialogToClose();
    });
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

  it('stays closed with no places', () => {
    renderDialog({ places: [] });

    const dialog = screen.queryByRole('alertdialog');

    expect(dialog).not.toBeInTheDocument();
  });
});
