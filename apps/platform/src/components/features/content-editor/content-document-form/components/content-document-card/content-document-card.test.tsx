import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { CONTENT_ALIGNMENT } from '@shinefold/config/constants';
import { SEO_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { ContentDocumentCard } from './content-document-card';

const cardFaker = createMockFaker(8848);
const MOCK_CARD_TITLE = cardFaker.lorem.words(4);
const MOCK_FIRST_LINE = cardFaker.lorem.sentence();
const MOCK_SECOND_LINE = cardFaker.lorem.sentence();
const CARD_NAME = { name: MOCK_CARD_TITLE };

const ALIGNMENT_OPTIONS =
  messages.contentModel.page_post.fields.contentAlignment.options;

const renderCard = (
  fields: Record<string, unknown> = {},
  fieldNames: readonly string[] = [SEO_FIELD],
) =>
  renderInContentDocumentForm(
    <ContentDocumentCard
      title={MOCK_CARD_TITLE}
      fieldNames={fieldNames}
      isCollapsible={true}
    />,
    { document: { ...mockPostDocument(), ...fields } },
  );

describe(`<${ContentDocumentCard.name}/>`, () => {
  describe('folded with a filled field', () => {
    let trigger: HTMLElement;

    beforeEach(() => {
      renderCard({
        [SEO_FIELD]: {
          metaTitle: '',
          metaDescription: `${MOCK_FIRST_LINE}\n${MOCK_SECOND_LINE}`,
        },
      });
      trigger = screen.getByRole('button', CARD_NAME);
    });

    it('names its button by the title, described by the first filled line', () => {
      expect(trigger).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));
      expect(trigger).toHaveAccessibleDescription(MOCK_FIRST_LINE);
    });

    it('drops the summary once opened', async () => {
      await userEvent.click(trigger);

      expect(trigger).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));
      expect(trigger).not.toHaveAccessibleDescription();
    });
  });

  it('describes a folded choice by its option label', () => {
    renderCard({ [POST_FIELD.CONTENT_ALIGNMENT]: CONTENT_ALIGNMENT.CENTER }, [
      POST_FIELD.CONTENT_ALIGNMENT,
    ]);

    const trigger = screen.getByRole('button', CARD_NAME);

    expect(trigger).toHaveAccessibleDescription(ALIGNMENT_OPTIONS.CENTER);
  });

  it('shows no summary while every field is empty', () => {
    renderCard();

    const trigger = screen.getByRole('button', CARD_NAME);

    expect(trigger).not.toHaveAccessibleDescription();
  });
});
