import { faker } from '@faker-js/faker';
import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { richTextInsertCopyKey } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import {
  ASIDE_BODY_FIELD,
  ASIDE_KIND,
  ASIDE_KIND_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import userEvent from '@testing-library/user-event';

faker.seed(8438);

const insertCopy = messages.contentEditor.richText.insert;
const asideCopy = insertCopy.kinds.aside;
const fieldsCopy = messages.contentModel.aside.fields;
const kindNames = fieldsCopy.kind.options;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const MOCK_PARAGRAPH = faker.lorem.words(4);
const MOCK_ASIDE_TEXT = faker.lorem.words(5);
const SUMMARY_KEY = richTextInsertCopyKey.summary(
  PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
);

const mockAside = (fields: Record<string, unknown>) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
  _key: faker.string.alphanumeric(8),
  ...fields,
});

vi.hoisted(() => {
  Object.defineProperty(InputEvent.prototype, 'getTargetRanges', {
    configurable: true,
    value: () => [],
  });
  Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
    configurable: true,
    value: () => new DOMRect(),
  });
});

vi.mock('@platform/server/content/resolve-rich-text-links-action');

const setup = (content: readonly unknown[]) =>
  renderInContentDocumentForm(<ContentField path={[POST_FIELD.CONTENT]} />, {
    document: { ...mockPostDocument(), [POST_FIELD.CONTENT]: content },
  });

describe('the aside insert', () => {
  beforeEach(() => {
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
  });

  describe('with an aside written in the Studio', () => {
    const summary = tInsert(SUMMARY_KEY, {
      kind: kindNames.TIP,
      text: MOCK_ASIDE_TEXT,
    });

    beforeEach(() => {
      setup([
        mockTextBlock({ text: MOCK_PARAGRAPH }),
        mockAside({
          [ASIDE_KIND_FIELD]: ASIDE_KIND.TIP,
          [ASIDE_BODY_FIELD]: [mockTextBlock({ text: MOCK_ASIDE_TEXT })],
        }),
      ]);
    });

    it('shows its kind and the first words of its text when closed', async () => {
      const block = await screen.findByRole('group', {
        name: `${asideCopy.name} ${summary}`,
      });

      expect(block).toBeVisible();
    });

    describe('once opened', () => {
      let form: HTMLElement;
      let kind: HTMLElement;

      beforeEach(async () => {
        const edit = await screen.findByRole('button', {
          name: insertCopy.edit,
        });
        await userEvent.click(edit);
        form = await screen.findByRole('group', { name: asideCopy.name });
        kind = within(form).getByRole('combobox', {
          name: fieldsCopy.kind.label,
        });
      });

      it('shows its kind and moves focus to Kind', async () => {
        expect(kind).toHaveTextContent(kindNames.TIP);
        await waitFor(() => {
          expect(kind).toHaveFocus();
        });
      });

      it('shows its text in a text area without headings, lists or inserts', () => {
        const text = within(form).getByRole('textbox', {
          name: fieldsCopy.body.label,
        });
        const insert = within(form).queryByRole('button', {
          name: insertCopy.insert,
        });

        expect(text).toHaveTextContent(MOCK_ASIDE_TEXT);
        expect(insert).not.toBeInTheDocument();
      });

      it('takes another kind and shows it in its summary', async () => {
        await userEvent.click(kind);
        const warning = await screen.findByRole('option', {
          name: kindNames.WARNING,
        });
        await userEvent.click(warning);
        const summary = await screen.findByText(
          tInsert(SUMMARY_KEY, {
            kind: kindNames.WARNING,
            text: MOCK_ASIDE_TEXT,
          }),
        );

        expect(summary).toBeVisible();
      });
    });
  });

  describe('with an aside missing its kind', () => {
    beforeEach(() => {
      setup([
        mockAside({
          [ASIDE_BODY_FIELD]: [mockTextBlock({ text: MOCK_ASIDE_TEXT })],
        }),
      ]);
    });

    it('opens on Fix with the message under Kind', async () => {
      const fix = await screen.findByRole('button', { name: insertCopy.fix });
      await userEvent.click(fix);
      const form = await screen.findByRole('group', { name: asideCopy.name });
      const message = within(form).getByText(
        messages.contentModel.rules.REQUIRED,
      );
      const kind = within(form).getByRole('combobox', {
        name: fieldsCopy.kind.label,
      });

      expect(message).toBeVisible();
      await waitFor(() => {
        expect(kind).toHaveFocus();
      });
    });
  });

  it('is offered with its hint and opens on Kind once inserted', async () => {
    setup([mockTextBlock({ text: MOCK_PARAGRAPH })]);
    const paragraph = await screen.findByText(MOCK_PARAGRAPH);
    await userEvent.click(paragraph);
    const insert = screen.getByRole('button', { name: insertCopy.insert });
    await userEvent.click(insert);
    const item = await screen.findByRole('menuitem', {
      name: new RegExp(asideCopy.name),
    });

    expect(item).toHaveTextContent(asideCopy.hint);

    await userEvent.click(item);
    const kind = await screen.findByRole('combobox', {
      name: fieldsCopy.kind.label,
    });

    await waitFor(() => {
      expect(kind).toHaveFocus();
    });
  });
});
