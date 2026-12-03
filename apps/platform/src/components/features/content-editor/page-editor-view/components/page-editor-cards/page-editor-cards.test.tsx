import { ModuleSectionUsesContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MODULE_PACK } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageEditorCards } from './page-editor-cards';

vi.mock('@platform/server/content/media/get-field-images-action');

const cardsFaker = createMockFaker(8481);

const MOCK_TEMPLATE_CARD = cardsFaker.lorem.words(3);
const MOCK_USE_COUNT = 3;
const MOCK_CTA_TITLE = cardsFaker.lorem.words(2);
const MOCK_CTA = mockReferenceCandidate({
  type: MOCK_CTA_MODULE_TYPE,
  title: MOCK_CTA_TITLE,
});
const MOCK_FAQ = mockReferenceCandidate({ type: MOCK_FAQ_MODULE_TYPE });
const MOCK_PRICING_ID = mockPageId();
const pageEditorCopy = makeEnTranslator('pageEditor');
const sectionsCopy = makeEnTranslator('moduleSectionsField');
const formCopy = makeEnTranslator('contentDocumentForm');
const landingFields = messages.contentModel.page_landing.fields;

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
  renderInContentDocumentForm(
    <ModuleSectionUsesContext value={{ [MOCK_CTA.id]: MOCK_USE_COUNT }}>
      <PageEditorCards templateSections={<p>{MOCK_TEMPLATE_CARD}</p>} />
    </ModuleSectionUsesContext>,
    {
      document: mockLandingPageDocument({
        modules: [
          mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_CTA.id),
          mockModuleMember(MOCK_FAQ_MODULE_TYPE, MOCK_FAQ.id),
          mockModuleMember(MOCK_PRICING_MODULE_TYPE, MOCK_PRICING_ID),
        ],
      }),
      context: {
        ...MOCK_CONTENT_MODEL_CONTEXT,
        entitledModulePacks: [MODULE_PACK.CORE],
      },
      references: mockContentReferences({
        [MOCK_CTA.id]: MOCK_CTA,
        [MOCK_FAQ.id]: MOCK_FAQ,
      }),
    },
  );
});

const sectionRows = () =>
  within(
    screen.getByRole('list', { name: landingFields.modules.label }),
  ).getAllByRole('listitem');

describe(`<${PageEditorCards.name}/>`, () => {
  it('shows the template’s card before the page’s own sections', () => {
    const templateCard = screen.getByText(MOCK_TEMPLATE_CARD);
    const sectionsHeading = screen.getByRole('heading', {
      name: pageEditorCopy('sections'),
    });
    const sectionCount = screen.getByText(
      pageEditorCopy('sectionCount', { count: 3 }),
    );

    expect(templateCard).toBeInTheDocument();
    expect(sectionsHeading).toBeInTheDocument();
    expect(sectionCount).toBeInTheDocument();
  });

  it('lists the page’s sections in the order the site shows them', () => {
    const titles = sectionRows().map(
      (row) => within(row).getAllByText(/./)[0]?.textContent,
    );

    expect(titles).toEqual([
      MOCK_CTA_TITLE,
      MOCK_FAQ.title,
      messages.contentModel.module_pricing.title,
    ]);
  });

  it('marks a section used elsewhere and names the type of one used here', () => {
    const usedOn = screen.getByText(
      sectionsCopy('usedOn', { count: MOCK_USE_COUNT }),
    );
    const typeName = screen.getByText(messages.contentModel.module_faq.title);

    expect(usedOn).toBeInTheDocument();
    expect(typeName).toBeInTheDocument();
  });

  it('marks a section outside the plan with the plan’s reason', () => {
    const reason = screen.getByText(
      messages.contentModel.rules.MODULES_ENTITLED,
    );

    expect(reason).toBeInTheDocument();
  });

  it('removes a section from the page', async () => {
    const [firstRemove] = screen.getAllByRole('button', {
      name: sectionsCopy('remove'),
    });

    await user.click(firstRemove!);
    const removedTitle = screen.queryByText(MOCK_CTA_TITLE);

    expect(sectionRows()).toHaveLength(2);
    expect(removedTitle).not.toBeInTheDocument();
  });

  describe('with Page details and Search and sharing', () => {
    let showButtons: HTMLElement[];

    beforeEach(() => {
      showButtons = [
        pageEditorCopy('details'),
        pageEditorCopy('searchAndSharing'),
      ].map((title) =>
        screen.getByRole('button', {
          name: formCopy('showSection', { title }),
        }),
      );
    });

    it('starts both folded', () => {
      showButtons.forEach((show) =>
        expect(show).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false)),
      );
    });

    it('shows no section navigation setting once opened', async () => {
      for (const show of showButtons) {
        await user.click(show);
      }
      const parentLabel = screen.getByText(landingFields.parent.label);
      const sectionNavigation = screen.queryByText(
        landingFields.sectionNavigation.label,
      );
      const showSectionNavigation = screen.queryByText(
        landingFields.showSectionNavigation.label,
      );

      expect(parentLabel).toBeInTheDocument();
      expect(sectionNavigation).not.toBeInTheDocument();
      expect(showSectionNavigation).not.toBeInTheDocument();
    });
  });
});
