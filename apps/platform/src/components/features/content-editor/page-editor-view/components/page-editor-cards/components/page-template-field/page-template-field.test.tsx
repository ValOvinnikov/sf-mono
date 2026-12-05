import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { EDITOR_CONTENT_VIEWER } from '@platform/testing/content-editor/content-viewers';
import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageTemplateOption,
  mockPageTemplates,
} from '@platform/testing/content-editor/page-template-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import {
  renderWithIntl,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageTemplateField } from './page-template-field';

vi.mock('@platform/i18n/base-navigation');

const fieldFaker = createMockFaker(8995);

const MOCK_USE_COUNT = fieldFaker.number.int({ min: 2, max: 9 });
const MOCK_CHOSEN = mockPageTemplateOption({ useCount: MOCK_USE_COUNT });
const MOCK_UNUSED = mockPageTemplateOption();
const MOCK_UNTITLED = mockPageTemplateOption({ title: undefined });
const MOCK_TEMPLATES = mockPageTemplates([
  MOCK_CHOSEN,
  MOCK_UNUSED,
  MOCK_UNTITLED,
]);
const pageEditorCopy = makeEnTranslator('pageEditor');
const templateEditorCopy = makeEnTranslator('templateEditor');
const listCopy = makeEnTranslator('templateList');
const PAGE_KIND = templateEditorCopy(`kinds.${MOCK_TEMPLATES.type}.name`);
const UNTITLED = mockUntitledTitle(MOCK_TEMPLATES.type);
const usedBy = (count: number) =>
  templateEditorCopy('usedBy', {
    count,
    kind: templateEditorCopy(`kinds.${MOCK_TEMPLATES.type}.one`),
    kindPlural: templateEditorCopy(`kinds.${MOCK_TEMPLATES.type}.other`),
  });

let user: UserEvent;
let savePage: ReturnType<typeof mockSaveContentDraft>;

const renderField = (viewer?: typeof EDITOR_CONTENT_VIEWER) => {
  const form = inContentDocumentForm(
    <PageTemplateField templates={MOCK_TEMPLATES} />,
    {
      saveDraft: savePage,
      document: mockLandingPageDocument({
        [TEMPLATE_FIELD]: mockReference(MOCK_CHOSEN.id),
      }),
    },
  );

  return renderWithIntl(
    viewer ? (
      <ContentViewerProvider value={viewer}>{form}</ContentViewerProvider>
    ) : (
      form
    ),
  );
};

const templateSelect = () =>
  screen.getByRole('combobox', { name: templateEditorCopy('template') });

const openTemplates = async () => {
  const select = templateSelect();
  await user.click(select);
  return screen.findByRole('listbox');
};

beforeEach(() => {
  user = userEvent.setup();
  savePage = mockSaveContentDraft();
});

describe(`<${PageTemplateField.name}/>`, () => {
  describe('for an owner', () => {
    beforeEach(() => {
      renderField();
    });

    it('shows the chosen template and how many pages use it', () => {
      const select = templateSelect();

      expect(select).toHaveTextContent(MOCK_CHOSEN.title!);
      expect(select).toHaveTextContent(usedBy(MOCK_USE_COUNT));
    });

    it('says what the template adds and links to its editor', () => {
      const hint = screen.getByText(pageEditorCopy('templateHint'));
      const editLink = screen.getByRole('link', {
        name: pageEditorCopy('editThisTemplate'),
      });

      expect(hint).toBeVisible();
      expect(editLink).toHaveAttribute('href', MOCK_CHOSEN.editHref);
    });

    describe('with the list open', () => {
      let listbox: HTMLElement;

      beforeEach(async () => {
        listbox = await openTemplates();
      });

      it('lists the kind’s templates with their use, naming an untitled one as the Templates list does', async () => {
        const names = within(listbox)
          .getAllByRole('option')
          .map(({ textContent }) => textContent);

        expect(names).toEqual([
          `${MOCK_CHOSEN.title}${usedBy(MOCK_USE_COUNT)}`,
          `${MOCK_UNUSED.title}${listCopy('notUsed')}`,
          `${UNTITLED}${listCopy('notUsed')}`,
          listCopy('new.title'),
        ]);
      });

      it('saves another template as the page’s draft change', async () => {
        const unused = within(listbox).getByRole('option', {
          name: new RegExp(MOCK_UNUSED.title!),
        });

        await user.click(unused);

        await waitFor(() =>
          expect(savePage).toHaveBeenCalledWith(
            expect.objectContaining({
              document: expect.objectContaining({
                [TEMPLATE_FIELD]: mockReference(MOCK_UNUSED.id),
              }),
            }),
          ),
        );
      });

      it('opens New template for this kind of page only', async () => {
        const newTemplate = within(listbox).getByRole('option', {
          name: listCopy('new.title'),
        });

        await user.click(newTemplate);
        const dialog = await screen.findByRole('dialog', {
          name: listCopy('new.title'),
        });
        const usedFor = within(dialog).getByRole('combobox', {
          name: listCopy('new.usedForLabel'),
        });

        expect(usedFor).toHaveTextContent(PAGE_KIND);
        expect(savePage).not.toHaveBeenCalled();
      });
    });
  });

  describe('for an editor', () => {
    let listbox: HTMLElement;

    beforeEach(async () => {
      renderField(EDITOR_CONTENT_VIEWER);
      listbox = await openTemplates();
    });

    it('offers no New template', () => {
      const options = within(listbox).getAllByRole('option');
      const newTemplate = within(listbox).queryByRole('option', {
        name: listCopy('new.title'),
      });

      expect(options).toHaveLength(MOCK_TEMPLATES.options.length);
      expect(newTemplate).not.toBeInTheDocument();
    });

    it('saves the template the editor chooses', async () => {
      const unused = within(listbox).getByRole('option', {
        name: new RegExp(MOCK_UNUSED.title!),
      });

      await user.click(unused);

      await waitFor(() =>
        expect(savePage).toHaveBeenCalledWith(
          expect.objectContaining({
            document: expect.objectContaining({
              [TEMPLATE_FIELD]: mockReference(MOCK_UNUSED.id),
            }),
          }),
        ),
      );
    });
  });
});
