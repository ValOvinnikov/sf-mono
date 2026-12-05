import { faker } from '@faker-js/faker';
import { RICH_TEXT_LINK_TEST_ID } from '@platform/constants/rich-text-link';
import messages from '@platform/i18n/messages/en.json';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { savePastedRichTextLinksAction } from '@platform/server/content/save-pasted-rich-text-links-action';
import { saveRichTextLinkAction } from '@platform/server/content/save-rich-text-link-action';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import {
  hoverLinkedText,
  MOCK_LINKED_TEXT,
  MOCK_RICH_TEXT_LABEL,
  mockLinkRef,
  mockRichTextFieldActions,
  renderRichTextField,
} from '@platform/testing/content-editor/render-rich-text-field';
import { mockRichTextLink } from '@platform/testing/content-editor/rich-text-link-fixtures';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockLinkedTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { pasteHtml } from '@platform/testing/portable-text-editor/paste-portable-text';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { tenantSiteUrl } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { CONTENT_RULE, LINK_TYPE } from '@shinefold/config/constants';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { RichTextField } from './rich-text-field';

faker.seed(8435);

const linkCopy = messages.contentEditor.richText.link;
const MOCK_ADDRESS = faker.internet.url();
const MOCK_LINKED_PAGE = {
  id: faker.string.uuid(),
  title: faker.lorem.words(3),
  address: `/${faker.lorem.slug()}`,
  isPublished: true,
};
const MOCK_PAGE_TITLE = faker.lorem.words(2);
const MOCK_PAGE_ADDRESSES = [
  `/${faker.lorem.slug()}`,
  `/${faker.lorem.slug()}`,
];
const openCopy = new RegExp(`^${linkCopy.card.openDestination}`);
const MOCK_SECOND_ADDRESS = faker.internet.url();
const MOCK_FIRST_PASTED = faker.lorem.words(2);
const MOCK_SECOND_PASTED = faker.lorem.words(2);
const MOCK_PASTED_TEXT = `${MOCK_FIRST_PASTED} ${MOCK_SECOND_PASTED}`;
const MOCK_FIRST_LINK_ID = faker.string.uuid();
const MOCK_SECOND_LINK_ID = faker.string.uuid();

await vi.hoisted(async () => {
  const { stubEditorGeometry } =
    await import('@platform/testing/portable-text-editor/stub-editor-geometry');
  stubEditorGeometry();
});

vi.mock('@platform/server/content/list-reference-candidates-action');
vi.mock('@platform/server/content/list-saved-links-action');
vi.mock('@platform/server/content/resolve-rich-text-links-action');
vi.mock('@platform/server/content/save-pasted-rich-text-links-action');
vi.mock('@platform/server/content/save-rich-text-link-action');

describe(`<${RichTextField.name}/> links`, () => {
  beforeEach(() => {
    mockRichTextFieldActions();
  });

  describe('with a linked text whose link exists', () => {
    const setupLink = (
      overrides: Partial<TRichTextLink> = {},
      fieldOverrides: Partial<ComponentProps<typeof RichTextField>> = {},
    ) => {
      const linkId = faker.string.uuid();
      vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
        isLoaded: true,
        links: [mockRichTextLink(linkId, overrides)],
      });
      renderRichTextField({
        value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef(linkId))],
        ...fieldOverrides,
      });
    };

    describe('as a saved link', () => {
      beforeEach(async () => {
        setupLink();
        await waitFor(() => {
          expect(resolveRichTextLinksAction).toHaveBeenCalled();
        });
      });

      it('leaves it unmarked', async () => {
        const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
        const deletedMark = screen.queryByText(linkCopy.destinationDeleted);

        expect(deletedMark).not.toBeInTheDocument();
        expect(linkedText).toBeVisible();
      });

      describe('once its text is clicked', () => {
        let card: HTMLElement;

        beforeEach(async () => {
          const linkedText = await screen.findByText(MOCK_LINKED_TEXT);
          await userEvent.click(linkedText);
          card = await screen.findByRole('dialog', { name: MOCK_LINK_TITLE });
        });

        it('keeps the Link dialog closed', () => {
          const dialog = screen.queryByRole('dialog', {
            name: linkCopy.link,
          });

          expect(card).toBeVisible();
          expect(dialog).not.toBeInTheDocument();
        });

        describe('after Tab from the text', () => {
          beforeEach(async () => {
            await userEvent.tab();
          });

          it('focuses the card actions', () => {
            const edit = within(card).getByRole('button', {
              name: linkCopy.card.editLink,
            });

            expect(edit).toHaveFocus();
          });

          it('returns focus to the text on Escape', async () => {
            await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);
            const text = screen.getByRole('textbox', {
              name: MOCK_RICH_TEXT_LABEL,
            });

            await waitFor(() => {
              expect(card).not.toBeInTheDocument();
            });
            expect(text).toHaveFocus();
          });
        });
      });

      describe('once hovered', () => {
        let card: HTMLElement;

        beforeEach(async () => {
          card = await hoverLinkedText(MOCK_LINK_TITLE);
        });

        it('opens the Link dialog from Edit', async () => {
          const edit = within(card).getByRole('button', {
            name: linkCopy.card.editLink,
          });
          await userEvent.click(edit);
          const dialog = await screen.findByRole('dialog', {
            name: linkCopy.link,
          });

          expect(dialog).toBeVisible();
        });

        it('closes on Escape', async () => {
          await userEvent.keyboard(USER_EVENT_KEY.ESCAPE);

          await waitFor(() => {
            expect(card).not.toBeInTheDocument();
          });
        });
      });
    });

    it('shows the page it goes to and its address on hover', async () => {
      setupLink({ title: undefined, page: MOCK_LINKED_PAGE });
      const card = await hoverLinkedText(MOCK_LINKED_PAGE.title);
      const open = within(card).getByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(MOCK_LINKED_PAGE.address);
      expect(open).toHaveAttribute(
        'href',
        `${tenantSiteUrl(MOCK_TENANT_DOMAIN)}${MOCK_LINKED_PAGE.address}`,
      );
    });

    it('shows a web address in full, opening in a new tab', async () => {
      setupLink({
        linkType: LINK_TYPE.EXTERNAL,
        url: MOCK_ADDRESS,
        openInNewTab: true,
      });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const open = within(card).getByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(MOCK_ADDRESS);
      expect(card).toHaveTextContent(linkCopy.card.opensInNewTab);
      expect(open).toHaveAttribute('href', MOCK_ADDRESS);
    });

    it('says a page is not published yet and offers no Open', async () => {
      setupLink({ page: { ...MOCK_LINKED_PAGE, isPublished: false } });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const open = within(card).queryByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(linkCopy.card.notPublished);
      expect(open).not.toBeInTheDocument();
    });

    it('names the card Link while the link resolves', async () => {
      vi.mocked(resolveRichTextLinksAction).mockReturnValue(
        new Promise(() => {}),
      );
      renderRichTextField({
        value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef())],
      });
      const card = await hoverLinkedText(linkCopy.link);

      expect(card).toBeVisible();
    });

    it('offers Open and no Edit when the field cannot be edited', async () => {
      setupLink({ page: MOCK_LINKED_PAGE }, { isReadOnly: true });
      const card = await hoverLinkedText(MOCK_LINK_TITLE);
      const buttons = within(card).queryAllByRole('button');
      const links = within(card).queryAllByRole('link');

      expect(buttons).toEqual([]);
      expect(links).toHaveLength(1);
    });
  });

  describe('with a linked text whose link was deleted', () => {
    const openDialog = async () => {
      const card = await hoverLinkedText();
      const edit = within(card).getByRole('button', {
        name: linkCopy.card.editLink,
      });
      await userEvent.click(edit);
    };

    beforeEach(async () => {
      renderRichTextField({
        value: [mockLinkedTextBlock(MOCK_LINKED_TEXT, mockLinkRef())],
      });
      await screen.findByText(linkCopy.destinationDeleted);
    });

    it('shows the linked text without dropping it', () => {
      const linkedText = screen.getByText(MOCK_LINKED_TEXT);

      expect(linkedText).toBeVisible();
    });

    it('marks it as pointing at a deleted destination', () => {
      const link = screen.getByTestId(RICH_TEXT_LINK_TEST_ID);

      expect(link).toHaveTextContent(
        `${MOCK_LINKED_TEXT}${linkCopy.destinationDeleted}`,
      );
    });

    it('says on hover that the link was deleted, with no Open', async () => {
      const card = await hoverLinkedText();
      const open = within(card).queryByRole('link', { name: openCopy });

      expect(card).toHaveTextContent(linkCopy.broken.LINK_DELETED);
      expect(open).not.toBeInTheDocument();
    });

    describe('with its dialog open on the search', () => {
      it('lists same-titled pages with each one’s path under the title', async () => {
        vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
          isLoaded: true,
          candidates: MOCK_PAGE_ADDRESSES.map((address) =>
            mockReferenceCandidate({ title: MOCK_PAGE_TITLE, address }),
          ),
        });
        await openDialog();
        const options = await screen.findAllByRole('option');

        expect(options.map(({ textContent }) => textContent)).toEqual(
          MOCK_PAGE_ADDRESSES.map((address) =>
            expect.stringContaining(`${MOCK_PAGE_TITLE}${address}`),
          ),
        );
      });

      it('lists a saved web-address link with its address', async () => {
        vi.mocked(listSavedLinksAction).mockResolvedValue({
          isLoaded: true,
          links: [
            mockRichTextLink(faker.string.uuid(), {
              linkType: LINK_TYPE.EXTERNAL,
              url: MOCK_ADDRESS,
            }),
          ],
        });
        await openDialog();
        const savedTab = screen.getByRole('button', {
          name: linkCopy.targets.SAVED,
        });
        await userEvent.click(savedTab);
        const option = await screen.findByRole('option');

        expect(option).toHaveTextContent(`${MOCK_LINK_TITLE}${MOCK_ADDRESS}`);
      });
    });

    describe('with its dialog open', () => {
      const saveAddress = async () => {
        const addressTab = screen.getByRole('button', {
          name: linkCopy.targets.ADDRESS,
        });
        await userEvent.click(addressTab);
        const address = screen.getByRole('textbox', {
          name: linkCopy.targets.ADDRESS,
        });
        await userEvent.type(address, MOCK_ADDRESS);
        const save = screen.getByRole('button', { name: linkCopy.save });
        await userEvent.click(save);

        return address;
      };

      beforeEach(openDialog);

      it('says the link it pointed to was deleted', async () => {
        const dialog = await screen.findByRole('dialog', {
          name: linkCopy.link,
        });

        expect(dialog).toHaveTextContent(linkCopy.broken.LINK_DELETED);
      });

      it('shows the rule message when a web address is refused', async () => {
        vi.mocked(saveRichTextLinkAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.INVALID,
          fieldErrors: { url: { reason: CONTENT_RULE.LINK_ADDRESS } },
        });
        const address = await saveAddress();

        await waitFor(() => {
          expect(address).toHaveAccessibleDescription(
            `${linkCopy.addressHint} ${messages.contentModel.rules.LINK_ADDRESS}`,
          );
        });
        expect(saveRichTextLinkAction).toHaveBeenCalledWith(
          expect.objectContaining({
            destination: {
              linkType: LINK_TYPE.EXTERNAL,
              url: MOCK_ADDRESS,
              openInNewTab: false,
            },
          }),
        );
      });

      it('says the link could not be saved when saving fails', async () => {
        vi.mocked(saveRichTextLinkAction).mockResolvedValue(
          toOutcome(ACTION_OUTCOME.SERVER_ERROR),
        );
        await saveAddress();
        const alert = await screen.findByText(linkCopy.saveFailed);

        expect(alert).toBeVisible();
      });
    });
  });

  describe('when a paragraph with two links is pasted from a web page', () => {
    const pasteLinks = async (firstHref: string, secondHref: string) => {
      const onChange = vi.fn();
      renderRichTextField({ onChange });
      const text = screen.getByRole('textbox', { name: MOCK_RICH_TEXT_LABEL });
      await pasteHtml(
        text,
        `<p><a href="${firstHref}">${MOCK_FIRST_PASTED}</a> <a href="${secondHref}">${MOCK_SECOND_PASTED}</a></p>`,
        MOCK_PASTED_TEXT,
      );

      return onChange;
    };

    const unlinkedParagraph = [
      expect.objectContaining({
        markDefs: [],
        children: [expect.objectContaining({ text: MOCK_PASTED_TEXT })],
      }),
    ];

    const lastMarkDefs = (onChange: ReturnType<typeof vi.fn>) =>
      onChange.mock.lastCall?.[0]?.[0]?.markDefs;

    beforeEach(() => {
      vi.mocked(savePastedRichTextLinksAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
        linkIds: {
          [MOCK_ADDRESS]: MOCK_FIRST_LINK_ID,
          [MOCK_SECOND_ADDRESS]: MOCK_SECOND_LINK_ID,
        },
      });
    });

    it.each([
      {
        kind: 'two addresses as two links',
        hrefs: [MOCK_ADDRESS, MOCK_SECOND_ADDRESS],
        linkIds: [MOCK_FIRST_LINK_ID, MOCK_SECOND_LINK_ID],
        urls: [MOCK_ADDRESS, MOCK_SECOND_ADDRESS],
      },
      {
        kind: 'a repeated address as one link',
        hrefs: [MOCK_ADDRESS, MOCK_ADDRESS],
        linkIds: [MOCK_FIRST_LINK_ID, MOCK_FIRST_LINK_ID],
        urls: [MOCK_ADDRESS],
      },
      {
        kind: 'an address padded with spaces as its trimmed address',
        hrefs: [` ${MOCK_ADDRESS} `, MOCK_SECOND_ADDRESS],
        linkIds: [MOCK_FIRST_LINK_ID, MOCK_SECOND_LINK_ID],
        urls: [MOCK_ADDRESS, MOCK_SECOND_ADDRESS],
      },
    ])(
      'keeps $kind, saved in one request',
      async ({ hrefs: [firstHref = '', secondHref = ''], linkIds, urls }) => {
        const onChange = await pasteLinks(firstHref, secondHref);

        await waitFor(() => {
          expect(lastMarkDefs(onChange)).toEqual(
            linkIds.map((linkId) =>
              expect.objectContaining(mockLinkRef(linkId)),
            ),
          );
        });
        expect(savePastedRichTextLinksAction).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ urls }),
        );
      },
    );

    it('opens each pasted link at its own address from the link card', async () => {
      await pasteLinks(MOCK_ADDRESS, MOCK_SECOND_ADDRESS);
      const card = await hoverLinkedText(undefined, MOCK_SECOND_PASTED);
      const open = within(card).getByRole('link', { name: openCopy });

      expect(open).toHaveAttribute('href', MOCK_SECOND_ADDRESS);
    });

    it('pastes an email or script link as plain text without its address', async () => {
      const onChange = await pasteLinks(
        `mailto:${faker.internet.email()}`,
        'javascript:void(0)',
      );

      await waitFor(() => {
        expect(onChange).toHaveBeenLastCalledWith(unlinkedParagraph);
      });
      expect(savePastedRichTextLinksAction).not.toHaveBeenCalled();
    });

    it.each([
      {
        kind: 'the save fails',
        arrange: () =>
          vi
            .mocked(savePastedRichTextLinksAction)
            .mockResolvedValue(toOutcome(ACTION_OUTCOME.SERVER_ERROR)),
      },
      {
        kind: 'the request is lost',
        arrange: () =>
          vi
            .mocked(savePastedRichTextLinksAction)
            .mockRejectedValue(new Error(faker.lorem.words(2))),
      },
    ])(
      'pastes the text unlinked and says so when $kind',
      async ({ arrange }) => {
        arrange();
        const onChange = await pasteLinks(MOCK_ADDRESS, MOCK_SECOND_ADDRESS);
        const message = await screen.findByText(linkCopy.saveFailed);

        await waitFor(() => {
          expect(onChange).toHaveBeenLastCalledWith(unlinkedParagraph);
        });
        expect(message).toBeVisible();
      },
    );
  });
});
