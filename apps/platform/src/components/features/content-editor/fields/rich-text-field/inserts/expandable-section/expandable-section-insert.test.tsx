import { faker } from '@faker-js/faker';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { LIVE_REGION_TEST_ID } from '@platform/constants/live-region';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { renderPostContent } from '@platform/testing/content-editor/render-post-content';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { BODY_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';

faker.seed(8440);

const insertCopy = messages.contentEditor.richText.insert;
const sectionCopy = insertCopy.kinds.expandableSection;
const cookieListCopy = insertCopy.kinds.cookieList;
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
    [BODY_FIELD]: [mockTextBlock({ text: MOCK_SECTION_TEXT })],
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

const openForm = async () => {
  const edit = await screen.findByRole('button', { name: insertCopy.edit });
  await userEvent.click(edit);

  return screen.findByRole('group', { name: sectionCopy.name });
};

describe('the expandable section insert', () => {
  it('shows its title when closed', async () => {
    renderPostContent([mockFilledSection()]);
    const block = await screen.findByRole('group', {
      name: `${sectionCopy.name} ${MOCK_SECTION_TITLE}`,
    });

    expect(block).toBeVisible();
  });

  it('reads as untitled when closed without a title', async () => {
    renderPostContent([mockSection()]);
    const block = await screen.findByRole('group', {
      name: `${sectionCopy.name} ${sectionCopy.summary}`,
    });

    expect(block).toBeVisible();
  });

  describe('with a section written in the Studio, once opened', () => {
    const onDocument = vi.fn<(document: TContentDocument) => void>();
    let content: readonly unknown[];
    let form: HTMLElement;
    let title: HTMLElement;

    beforeEach(async () => {
      content = [mockTextBlock({ text: MOCK_PARAGRAPH }), mockFilledSection()];
      renderPostContent(content, <DocumentProbe onDocument={onDocument} />);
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
      beforeEach(async () => {
        const sectionText = within(form).getByText(MOCK_SECTION_TEXT);
        await userEvent.click(sectionText);
        const insert = within(form).getByRole('button', {
          name: insertCopy.insert,
        });
        await userEvent.click(insert);
      });

      it('offers the aside and the cookie list', async () => {
        const aside = await screen.findByRole('menuitem', {
          name: new RegExp(insertCopy.kinds.aside.name),
        });
        const cookieList = screen.getByRole('menuitem', {
          name: new RegExp(cookieListCopy.name),
        });

        expect(aside).toBeVisible();
        expect(cookieList).toBeVisible();
      });

      it('offers no expandable section or table', async () => {
        const items = await screen.findAllByRole('menuitem');
        const names = items.map(({ textContent }) => textContent);

        expect(names).not.toContainEqual(
          expect.stringContaining(sectionCopy.name),
        );
        expect(names).not.toContainEqual(
          expect.stringContaining(messages.contentModel.table.title),
        );
      });

      it('inserts a block into the section and announces it by name', async () => {
        const cookieList = await screen.findByRole('menuitem', {
          name: new RegExp(cookieListCopy.name),
        });
        await userEvent.click(cookieList);
        const status = screen.getByTestId(LIVE_REGION_TEST_ID);

        await waitFor(() => {
          expect(status).toHaveTextContent(
            tInsert('inserted', { kind: cookieListCopy.name }),
          );
        });
        const block = within(form).getByRole('group', {
          name: `${cookieListCopy.name} ${cookieListCopy.summary}`,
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
          [BODY_FIELD]: [mockTextBlock({ text: MOCK_SECTION_TEXT })],
        }),
    },
    {
      missing: fieldsCopy.body.label,
      section: () => mockSection({ [TITLE_FIELD]: MOCK_SECTION_TITLE }),
    },
  ])(
    'opens on Fix with the message under its $missing field',
    async ({ section }) => {
      renderPostContent([section()]);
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
    renderPostContent([mockTextBlock({ text: MOCK_PARAGRAPH })]);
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
