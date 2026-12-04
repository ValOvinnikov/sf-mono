import { faker } from '@faker-js/faker';
import {
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { LIVE_REGION_TEST_ID } from '@platform/constants/live-region';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { resolveRichTextLinksAction } from '@platform/server/content/resolve-rich-text-links-action';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import {
  EXPANDABLE_SECTION_BODY_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';

faker.seed(8440);

const insertCopy = messages.contentEditor.richText.insert;
const sectionCopy = insertCopy.kinds.expandableSection;
const fieldsCopy = messages.contentModel.expandableSection.fields;
const tInsert = makeEnTranslator('contentEditor.richText.insert');
const MOCK_PARAGRAPH = faker.lorem.words(4);
const MOCK_SECTION_TITLE = faker.lorem.words(3);
const MOCK_SECTION_TEXT = faker.lorem.words(5);
const MOCK_NEW_TITLE = faker.lorem.words(2);

const mockSection = (fields: Record<string, unknown> = {}) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION, fields);
const mockFilledSection = () =>
  mockSection({
    [TITLE_FIELD]: MOCK_SECTION_TITLE,
    [EXPANDABLE_SECTION_BODY_FIELD]: [
      mockTextBlock({ text: MOCK_SECTION_TEXT }),
    ],
  });

await vi.hoisted(async () => {
  const { stubEditorGeometry } =
    await import('@platform/testing/portable-text-editor/stub-editor-geometry');
  stubEditorGeometry();
});

vi.mock('@platform/server/content/resolve-rich-text-links-action');

const DocumentProbe = ({
  onDocument,
}: {
  onDocument: (document: TContentDocument) => void;
}) => {
  const { document } = useContentDocumentForm();

  useEffect(() => {
    onDocument(document);
  }, [document, onDocument]);

  return null;
};

const setup = (
  content: readonly unknown[],
  onDocument: (document: TContentDocument) => void = vi.fn(),
) =>
  renderInContentDocumentForm(
    <>
      <ContentField path={[POST_FIELD.CONTENT]} />
      <DocumentProbe onDocument={onDocument} />
    </>,
    { document: { ...mockPostDocument(), [POST_FIELD.CONTENT]: content } },
  );

const openForm = async () => {
  const edit = await screen.findByRole('button', { name: insertCopy.edit });
  await userEvent.click(edit);

  return screen.findByRole('group', { name: sectionCopy.name });
};

describe('the expandable section insert', () => {
  beforeEach(() => {
    stubIsContentEditable();
    stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);
    vi.mocked(resolveRichTextLinksAction).mockResolvedValue({
      isLoaded: true,
      links: [],
    });
  });

  it('shows its title when closed', async () => {
    setup([mockFilledSection()]);
    const block = await screen.findByRole('group', {
      name: `${sectionCopy.name} ${MOCK_SECTION_TITLE}`,
    });

    expect(block).toBeVisible();
  });

  it('reads as untitled when closed without a title', async () => {
    setup([mockSection()]);
    const block = await screen.findByRole('group', {
      name: `${sectionCopy.name} ${sectionCopy.summary}`,
    });

    expect(block).toBeVisible();
  });

  describe('with a section written in the Studio, once opened', () => {
    let onDocument: ReturnType<
      typeof vi.fn<(document: TContentDocument) => void>
    >;
    let content: readonly unknown[];
    let form: HTMLElement;
    let title: HTMLElement;

    beforeEach(async () => {
      onDocument = vi.fn();
      content = [mockTextBlock({ text: MOCK_PARAGRAPH }), mockFilledSection()];
      setup(content, onDocument);
      form = await openForm();
      title = within(form).getByRole('textbox', {
        name: fieldsCopy.title.label,
      });
    });

    it('shows its title and moves focus to Title', async () => {
      expect(title).toHaveValue(MOCK_SECTION_TITLE);
      await waitFor(() => {
        expect(title).toHaveFocus();
      });
    });

    it('shows its content in its own text', () => {
      const text = within(form).getByRole('textbox', {
        name: fieldsCopy.body.label,
      });

      expect(text).toHaveTextContent(MOCK_SECTION_TEXT);
    });

    it('keeps the section unchanged while it is left untouched', () => {
      const document = onDocument.mock.lastCall?.[0];

      expect(document?.[POST_FIELD.CONTENT]).toEqual(content);
    });

    it('takes a new title and shows it in its summary', async () => {
      await userEvent.clear(title);
      await userEvent.type(title, MOCK_NEW_TITLE);
      const block = await screen.findByRole('group', {
        name: `${sectionCopy.name} ${MOCK_NEW_TITLE}`,
      });

      expect(block).toBeVisible();
    });

    describe('its own insert menu', () => {
      let items: HTMLElement[];

      beforeEach(async () => {
        const sectionText = within(form).getByText(MOCK_SECTION_TEXT);
        await userEvent.click(sectionText);
        const insert = within(form).getByRole('button', {
          name: insertCopy.insert,
        });
        await userEvent.click(insert);
        items = await screen.findAllByRole('menuitem');
      });

      it('offers the aside and the cookie list but no expandable section', () => {
        const names = items.map(({ textContent }) => textContent);

        expect(names).toEqual([
          expect.stringContaining(insertCopy.kinds.aside.name),
          expect.stringContaining(insertCopy.kinds.cookieList.name),
        ]);
      });

      it('inserts a block into the section and announces it by name', async () => {
        const cookieList = items.find(({ textContent }) =>
          textContent?.includes(insertCopy.kinds.cookieList.name),
        );
        await userEvent.click(cookieList as HTMLElement);
        const status = screen.getByTestId(LIVE_REGION_TEST_ID);

        await waitFor(() => {
          expect(status).toHaveTextContent(
            tInsert('inserted', { kind: insertCopy.kinds.cookieList.name }),
          );
        });
        const block = within(form).getByRole('group', {
          name: `${insertCopy.kinds.cookieList.name} ${insertCopy.kinds.cookieList.summary}`,
        });

        expect(block).toBeVisible();
      });
    });
  });

  it.each([
    {
      missing: fieldsCopy.title.label,
      section: () =>
        mockSection({
          [EXPANDABLE_SECTION_BODY_FIELD]: [
            mockTextBlock({ text: MOCK_SECTION_TEXT }),
          ],
        }),
    },
    {
      missing: fieldsCopy.body.label,
      section: () => mockSection({ [TITLE_FIELD]: MOCK_SECTION_TITLE }),
    },
  ])(
    'opens on Fix with the message under its $missing field',
    async ({ section }) => {
      setup([section()]);
      const fix = await screen.findByRole('button', { name: insertCopy.fix });
      await userEvent.click(fix);
      const form = await screen.findByRole('group', { name: sectionCopy.name });
      const message = await within(form).findByText(
        messages.contentModel.rules.REQUIRED,
      );

      expect(message).toBeVisible();
    },
  );

  it('is offered with its hint and opens on Title once inserted', async () => {
    setup([mockTextBlock({ text: MOCK_PARAGRAPH })]);
    const paragraph = await screen.findByText(MOCK_PARAGRAPH);
    await userEvent.click(paragraph);
    const insert = screen.getByRole('button', { name: insertCopy.insert });
    await userEvent.click(insert);
    const item = await screen.findByRole('menuitem', {
      name: new RegExp(sectionCopy.name),
    });

    expect(item).toHaveTextContent(sectionCopy.hint);

    await userEvent.click(item);
    const title = await screen.findByRole('textbox', {
      name: fieldsCopy.title.label,
    });

    await waitFor(() => {
      expect(title).toHaveFocus();
    });
  });
});
