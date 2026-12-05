import { faker } from '@faker-js/faker';
import messages from '@platform/i18n/messages/en.json';
import { savePastedRichTextLinksAction } from '@platform/server/content/save-pasted-rich-text-links-action';
import {
  hoverLinkedText,
  MOCK_RICH_TEXT_LABEL,
  mockLinkRef,
  mockRichTextFieldActions,
  renderRichTextField,
} from '@platform/testing/content-editor/render-rich-text-field';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { pasteHtml } from '@platform/testing/portable-text-editor/paste-portable-text';
import { ACTION_OUTCOME } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

import { RichTextField } from './rich-text-field';

faker.seed(8913);

const linkCopy = messages.contentEditor.richText.link;
const openCopy = new RegExp(`^${linkCopy.card.openDestination}`);
const MOCK_ADDRESS = faker.internet.url();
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

describe(`<${RichTextField.name}/> link paste`, () => {
  beforeEach(() => {
    mockRichTextFieldActions();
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
