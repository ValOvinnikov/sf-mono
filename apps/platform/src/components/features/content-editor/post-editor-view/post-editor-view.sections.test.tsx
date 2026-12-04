import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockPublishContent } from '@platform/testing/content-editor/action-fixtures';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_BEFORE_SCHEDULED_AT,
  MOCK_SCHEDULED_AT,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import { formatMockPublishDate } from '@platform/testing/content-editor/publish-date-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import {
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const sectionCountCopy = makeEnTranslator('moduleSectionsCard');
const SECTIONS_LABEL = messages.contentModel.page_post.fields.modules.label;
const { publish: PUBLISH } = messages.contentEditor;
const CTA_NAME = messages.contentModel.module_cta.title;
const FAQ_NAME = messages.contentModel.module_faq.title;
const SCHEDULED_TOAST = makeEnTranslator('contentEditor.publish')(
  'scheduledToast',
  { date: formatMockPublishDate(MOCK_SCHEDULED_AT) },
);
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
  document: TContentDocument = mockPostDocument({ modules: MOCK_SECTIONS }),
) =>
  renderView({
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions({ publishContent, publishSet }),
    sections: {
      ...mockPostEditorViewProps().sections,
      template: <p>{MOCK_TEMPLATE_CARD}</p>,
    },
  });

const headerButton = (name: string) =>
  screen.getAllByRole('button', { name })[0]!;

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

    await user.click(headerButton(PUBLISH.publishAction));

    await waitForExpect(() => {
      expect(publishSet.publish).toHaveBeenCalledOnce();
    });
    expect(publishContent).not.toHaveBeenCalled();
  });

  describe('a post dated ahead', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'], now: MOCK_BEFORE_SCHEDULED_AT });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('schedules its sections with it', async () => {
      const publishSet = mockPublishSetActions();
      setup(
        publishSet,
        mockPublishContent(),
        mockPostDocument({
          modules: MOCK_SECTIONS,
          [POST_FIELD.PUBLISHED_AT]: MOCK_SCHEDULED_AT.toISOString(),
        }),
      );

      await user.click(headerButton(PUBLISH.scheduleAction));
      const toast = await screen.findByText(SCHEDULED_TOAST);

      expect(publishSet.publish).toHaveBeenCalledOnce();
      expect(toast).toBeVisible();
    });
  });
});
