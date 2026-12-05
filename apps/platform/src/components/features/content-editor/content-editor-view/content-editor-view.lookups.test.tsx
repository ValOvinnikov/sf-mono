import {
  CONTENT_DOCUMENT_STATUS,
  DOCUMENT_PROBLEM_ALERT_TEST_ID,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockPublishContent } from '@platform/testing/content-editor/action-fixtures';
import {
  LINK_TITLE_FIELD_NAME,
  mockContentEditorDocument,
  mockContentEditorViewProps,
  typeInLinkTitle,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_LINK_TYPE_NAME,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockLookupProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  renderWithIntl,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { contentTypeNames } from '@platform/utils/untitled-content-title/untitled-content-title';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  CONTENT_LOOKUP_RULE,
  LOCALE_ISO_CODES,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import type { TContentProblem } from '@shinefold/config/content-model';
import { TITLE_FIELD } from '@shinefold/config/content-model/fields';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/base-navigation');

const tRules = makeEnTranslator('contentModel.rules');
const tPublish = makeEnTranslator('contentEditor.publish');
const { type: LINK_TYPE_TITLE, typeInSentence: LINK_IN_SENTENCE } =
  contentTypeNames(makeEnTranslator('contentModel'), MOCK_LINK_TYPE_NAME);
const PUBLISH_NAME = { name: messages.contentEditor.publish.publishAction };
const ADDRESS_TAKEN = tRules(CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE, {
  typeInSentence: LINK_IN_SENTENCE,
});
const ALREADY_IN_ENGLISH = tRules(CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE, {
  typeInSentence: LINK_IN_SENTENCE,
  language: messages.languageNames.EN,
});
const MOCK_TITLE_PROBLEM = mockLookupProblem([TITLE_FIELD]);
const MOCK_DOCUMENT_PROBLEM: TContentProblem = {
  path: [],
  level: RULE_LEVEL.ERROR,
  code: CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE,
  params: { language: LOCALE_ISO_CODES.EN },
};
const MOCK_VIEW_PROPS = mockContentEditorViewProps();

describe(`<${ContentEditorView.name}/> lookup problems`, () => {
  let user: UserEvent;
  let publishContent: ReturnType<typeof mockPublishContent>;

  const pressPublish = async () => {
    const [button] = screen.getAllByRole('button', PUBLISH_NAME);
    await user.click(button!);
  };

  const publishReturning = async (
    result: Awaited<ReturnType<typeof publishContent>>,
  ) => {
    publishContent.mockResolvedValueOnce(result);
    renderWithIntl(
      <ContentEditorView
        {...MOCK_VIEW_PROPS}
        loaded={mockContentEditorDocument({
          document: mockLinkDocument(),
          status: CONTENT_DOCUMENT_STATUS.DRAFT,
        })}
        actions={{ ...MOCK_VIEW_PROPS.actions, publishContent }}
      />,
    );
    await pressPublish();
  };

  const refuseWith = (problems: TContentProblem[]) =>
    publishReturning({ outcome: ACTION_OUTCOME.INVALID, problems });

  const closeProblems = async () => {
    const back = screen.getByRole('button', {
      name: messages.contentEditor.publish.backToEditing,
    });
    await user.click(back);
  };

  beforeEach(() => {
    user = userEvent.setup();
    publishContent = mockPublishContent();
  });

  describe('a lookup problem at a field', () => {
    beforeEach(async () => {
      await refuseWith([MOCK_TITLE_PROBLEM]);
    });

    it('lists it in the publish dialog by its field', () => {
      const dialog = screen.getByRole('alertdialog', {
        name: tPublish('problemsTitle', { count: 1 }),
      });

      expect(dialog).toHaveTextContent(ADDRESS_TAKEN);
    });

    it('shows it under its field until the field changes', async () => {
      await closeProblems();
      const message = screen.getByText(ADDRESS_TAKEN);
      expect(message).toBeVisible();

      await typeInLinkTitle(user);

      expect(message).not.toBeInTheDocument();
    });
  });

  describe('a lookup problem with no field', () => {
    beforeEach(async () => {
      await refuseWith([MOCK_DOCUMENT_PROBLEM]);
    });

    it('shows it above the form and in the dialog by the type alone', async () => {
      const dialog = screen.getByRole('alertdialog');
      const item = within(dialog).getByRole('button', {
        name: LINK_TYPE_TITLE,
      });
      await user.click(item);

      const alert = screen.getByTestId(DOCUMENT_PROBLEM_ALERT_TEST_ID);
      expect(alert).toHaveTextContent(ALREADY_IN_ENGLISH);
      await waitForExpect(() => expect(alert).toHaveFocus());
    });

    it('keeps it until the next publish', async () => {
      await closeProblems();
      await typeInLinkTitle(user);
      const message = screen.getByText(ALREADY_IN_ENGLISH);
      expect(message).toBeVisible();

      await pressPublish();

      await waitForExpect(() => expect(message).not.toBeInTheDocument());
    });
  });

  it('shows a lookup warning under its field after publishing', async () => {
    await publishReturning({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
      problems: [mockLookupProblem([TITLE_FIELD], RULE_LEVEL.WARNING)],
    });

    const warning = await screen.findByText(ADDRESS_TAKEN);
    const field = screen.getByRole('textbox', LINK_TITLE_FIELD_NAME);
    expect(warning).toBeVisible();
    expect(field).toBeVisible();
  });

  it('says the check could not run, naming the type', async () => {
    await publishReturning({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
      hasCheckFailed: true,
    });

    const message = await screen.findByText(
      tPublish('checkFailed', { typeInSentence: LINK_IN_SENTENCE }),
    );
    expect(message).toBeVisible();
  });

  it('says the page was not published when its redirect could not be saved', async () => {
    await publishReturning({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
      hasRedirectFailed: true,
    });

    const message = await screen.findByText(tPublish('redirectFailed'));
    expect(message).toBeVisible();
  });
});
