import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockPublishContent } from '@platform/testing/content-editor/action-fixtures';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
} from '@platform/testing/content-editor/editor-view-fixtures';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPostEditorViewProps } from '@platform/testing/content-editor/post-editor-view-fixtures';
import { mockPostSummarySetup } from '@platform/testing/content-editor/post-summary-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import {
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const SECTIONS_LABEL = messages.contentModel.page_post.fields.modules.label;
const sectionCountCopy = makeEnTranslator('moduleSectionsCard');
const PUBLISH_ACTION = messages.contentEditor.publish.publishAction;
const CTA_NAME = messages.contentModel.module_cta.title;
const FAQ_NAME = messages.contentModel.module_faq.title;
const sectionsFaker = createMockFaker(8505);
const MOCK_TEMPLATE_CARD = sectionsFaker.lorem.words(3);
const MOCK_SECTIONS = [
  mockModuleMember(MOCK_CTA_MODULE_TYPE),
  mockModuleMember(MOCK_FAQ_MODULE_TYPE),
];

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = (
  publishSet = mockPublishSetActions(),
  publishContent = mockPublishContent(),
  summary = mockPostSummarySetup(),
) =>
  renderView({
    loaded: mockContentEditorDocument({
      document: mockPostDocument({ modules: MOCK_SECTIONS }),
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: {
      ...mockContentEditorViewProps().actions,
      publishContent,
      publishSet,
    },
    summary,
    sections: {
      ...mockPostEditorViewProps().sections,
      template: <p>{MOCK_TEMPLATE_CARD}</p>,
    },
  });

describe(`<${PostEditorView.name}/> sections`, () => {
  const user = userEvent.setup();

  it('lists the template’s sections, then the post’s own in site order', () => {
    setup();
    const templateCard = screen.getByText(MOCK_TEMPLATE_CARD);
    const ownHeading = screen.getByRole('heading', { name: SECTIONS_LABEL });
    const count = screen.getByText(
      sectionCountCopy('sectionCount', { count: MOCK_SECTIONS.length }),
    );
    const rows = within(
      screen.getByRole('list', { name: SECTIONS_LABEL }),
    ).getAllByRole('listitem');

    expect(
      templateCard.compareDocumentPosition(ownHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(count).toBeInTheDocument();
    expect(rows[0]).toHaveTextContent(CTA_NAME);
    expect(rows[1]).toHaveTextContent(FAQ_NAME);
  });

  it('publishes the post with its sections', async () => {
    const publishSet = mockPublishSetActions();
    const publishContent = mockPublishContent();
    setup(publishSet, publishContent);
    const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

    await user.click(publish!);

    await waitForExpect(() => {
      expect(publishSet.publish).toHaveBeenCalledOnce();
    });
    expect(publishContent).not.toHaveBeenCalled();
  });

  it('reads the summary again once the post and its sections are published', async () => {
    const summary = mockPostSummarySetup();
    setup(mockPublishSetActions(), mockPublishContent(), summary);
    const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

    await user.click(publish!);

    await waitForExpect(() => {
      expect(summary.read).toHaveBeenCalled();
    });
  });
});
