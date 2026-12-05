import { InPlaceDocumentsContext } from '@platform/components/features/content-editor/fields/in-place-document';
import {
  MenuLinksContext,
  useMenuLinksState,
} from '@platform/components/features/content-editor/fields/menu-links';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import { mockDocumentCreated } from '@platform/testing/content-editor/action-fixtures';
import { mockLinkDocument } from '@platform/testing/content-editor/fixtures';
import { mockFooterDocument } from '@platform/testing/content-editor/footer-fixtures';
import { MOCK_MENU_LINK_ID } from '@platform/testing/content-editor/navigation-fixtures';
import { mockInPlaceActions } from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import {
  FOOTER_FINE_PRINT_FIELD,
  FOOTER_GROUPS_FIELD,
  FOOTER_SOCIAL_FIELD,
  LINK_GROUP_TYPE,
} from '@platform/utils/menu-items/footer-fields';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { FooterEditorCards } from './footer-editor-cards';

const footerCopy = makeEnTranslator('footerEditor');
const MOCK_UNTITLED_GROUP = mockUntitledTitle(LINK_GROUP_TYPE);

let user: UserEvent;
let createLink: ReturnType<
  typeof vi.fn<() => Promise<TNewContentDocumentResult>>
>;

const FooterWithLinks = () => (
  <MenuLinksContext
    value={useMenuLinksState({ links: {}, pages: {} }, createLink)}
  >
    <FooterEditorCards />
  </MenuLinksContext>
);

const rowsOf = (name: string) => {
  const list = screen.getByRole('list', { name });

  return within(list).getAllByRole('listitem');
};

const clickButton = async (name: string) => {
  const button = await screen.findByRole('button', { name });
  await user.click(button);
};

beforeEach(() => {
  user = userEvent.setup();
  createLink = vi
    .fn<() => Promise<TNewContentDocumentResult>>()
    .mockResolvedValue(mockDocumentCreated(MOCK_MENU_LINK_ID));
  renderInContentDocumentForm(
    <InPlaceDocumentsContext
      value={mockInPlaceActions(
        mockLinkDocument({ _type: LINK_DOCUMENT_TYPE }),
      )}
    >
      <FooterWithLinks />
    </InPlaceDocumentsContext>,
    {
      document: mockFooterDocument({
        [FOOTER_GROUPS_FIELD]: [],
        [FOOTER_SOCIAL_FIELD]: [],
        [FOOTER_FINE_PRINT_FIELD]: [],
      }),
    },
  );
});

describe(`<${FooterEditorCards.name}/>`, () => {
  it.each([
    footerCopy('linkGroups'),
    footerCopy('socialProfiles'),
    footerCopy('smallPrint'),
    footerCopy('about'),
  ])('shows the %s card', (title) => {
    const heading = screen.getByRole('heading', { name: title });

    expect(heading).toBeInTheDocument();
  });

  describe('once a link group is added', () => {
    beforeEach(async () => {
      await clickButton(footerCopy('addLinkGroup'));
    });

    it('lists the group', () => {
      expect(rowsOf(footerCopy('linkGroups'))).toHaveLength(1);
    });

    it('adds a link inside the group', async () => {
      await clickButton(
        footerCopy('addLinkTo', { heading: MOCK_UNTITLED_GROUP }),
      );
      const links = rowsOf(
        footerCopy('linksIn', { heading: MOCK_UNTITLED_GROUP }),
      );

      expect(links).toHaveLength(1);
    });
  });

  it('adds a social profile with a new link', async () => {
    await clickButton(footerCopy('addSocialProfile'));

    expect(createLink).toHaveBeenCalledOnce();
    expect(rowsOf(footerCopy('socialProfiles'))).toHaveLength(1);
  });

  describe('once the cookie settings link is in the small print', () => {
    beforeEach(async () => {
      await clickButton(footerCopy('addLink'));
      const cookieSettings = await screen.findByRole('menuitem', {
        name: footerCopy('addCookieSettings'),
      });
      await user.click(cookieSettings);
    });

    it('lists it without making a link', () => {
      expect(rowsOf(footerCopy('smallPrint'))).toHaveLength(1);
      expect(createLink).not.toHaveBeenCalled();
    });

    it('offers only a link to add next', async () => {
      await clickButton(footerCopy('addLink'));

      expect(createLink).toHaveBeenCalledOnce();
      expect(rowsOf(footerCopy('smallPrint'))).toHaveLength(2);
    });
  });
});
