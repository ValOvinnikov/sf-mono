import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import { SEO_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { ContentDocumentCard } from './content-document-card';

const cardFaker = createMockFaker(8848);
const MOCK_CARD_TITLE = cardFaker.lorem.words(4);
const MOCK_FIRST_LINE = cardFaker.lorem.sentence();
const MOCK_SECOND_LINE = cardFaker.lorem.sentence();
const CARD_NAME = { name: MOCK_CARD_TITLE };

const renderCard = (seo?: Record<string, string>) =>
  renderInContentDocumentForm(
    <ContentDocumentCard
      title={MOCK_CARD_TITLE}
      fieldNames={[SEO_FIELD]}
      isCollapsible={true}
    />,
    { document: { ...mockPostDocument(), [SEO_FIELD]: seo } },
  );

describe(`<${ContentDocumentCard.name}/>`, () => {
  describe('folded with a filled field', () => {
    let trigger: HTMLElement;

    beforeEach(() => {
      renderCard({
        metaTitle: '',
        metaDescription: `${MOCK_FIRST_LINE}\n${MOCK_SECOND_LINE}`,
      });
      trigger = screen.getByRole('button', CARD_NAME);
    });

    it('names its button by the title alone and describes it with the first filled line', () => {
      expect(trigger).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(false));
      expect(trigger).toHaveAccessibleDescription(MOCK_FIRST_LINE);
    });

    it('drops the summary once opened', async () => {
      await userEvent.click(trigger);

      expect(trigger).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));
      expect(trigger).not.toHaveAccessibleDescription();
    });
  });

  it('shows no summary while every field is empty', () => {
    renderCard();

    const trigger = screen.getByRole('button', CARD_NAME);

    expect(trigger).not.toHaveAccessibleDescription();
  });
});
