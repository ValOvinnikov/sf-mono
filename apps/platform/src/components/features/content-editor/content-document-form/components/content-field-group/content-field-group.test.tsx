import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { ContentFieldGroup } from './content-field-group';

const groupFaker = createMockFaker(8811);

const MOCK_CARD_TITLE_ID = groupFaker.string.alpha(8);
const MOCK_CARD_TITLE = groupFaker.lorem.words(3);
const MOCK_LABEL = groupFaker.lorem.words(2);
const MOCK_ERROR = groupFaker.lorem.sentence();
const MOCK_LOCK_REASON = groupFaker.lorem.sentence();
const MOCK_FIELD = groupFaker.lorem.words(2);

const renderTitledByCard = (lockReason?: string) =>
  renderWithIntl(
    <section aria-labelledby={MOCK_CARD_TITLE_ID}>
      <h2 id={MOCK_CARD_TITLE_ID}>{MOCK_CARD_TITLE}</h2>
      <ContentFieldGroup
        copy={{
          label: MOCK_LABEL,
          hint: undefined,
          error: MOCK_ERROR,
          warning: undefined,
          optionName: (value) => value,
        }}
        lockReason={lockReason}
        titleId={MOCK_CARD_TITLE_ID}
      >
        <p>{MOCK_FIELD}</p>
      </ContentFieldGroup>
    </section>,
  );

describe(`<${ContentFieldGroup.name}/>`, () => {
  describe('titled by its card', () => {
    it('shows no heading of its own and takes the card’s title as its name', () => {
      renderTitledByCard();
      const ownHeading = screen.queryByRole('heading', { name: MOCK_LABEL });
      const [, group] = screen.getAllByRole('region', {
        name: MOCK_CARD_TITLE,
      });

      expect(ownHeading).not.toBeInTheDocument();
      expect(group).toHaveAccessibleDescription(MOCK_ERROR);
      expect(group).toHaveTextContent(MOCK_FIELD);
    });

    it('shows its lock reason in place of its fields', () => {
      renderTitledByCard(MOCK_LOCK_REASON);
      const reason = screen.getByText(MOCK_LOCK_REASON);
      const field = screen.queryByText(MOCK_FIELD);

      expect(reason).toBeInTheDocument();
      expect(field).not.toBeInTheDocument();
    });
  });
});
