import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { REVEALED_FIELDS_TEST_ID } from '@platform/constants/content-editor';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useState } from 'react';

import { RevealingSwitchField } from './revealing-switch-field';

const faker = createMockFaker(8423);

const MOCK_SWITCH_LABEL = faker.lorem.words(2);
const MOCK_FIELD_LABEL = faker.lorem.words(2);
const MOCK_TYPED = faker.lorem.words(3);
const SWITCH_NAME = { name: MOCK_SWITCH_LABEL };
const FIELD_NAME = { name: MOCK_FIELD_LABEL };

const StatefulRevealingSwitch = () => {
  const [isOn, setIsOn] = useState(false);

  return (
    <RevealingSwitchField
      isOn={isOn}
      renderSwitch={(controls) => (
        <button
          type="button"
          aria-controls={controls}
          onClick={() => setIsOn((current) => !current)}
        >
          {MOCK_SWITCH_LABEL}
        </button>
      )}
    >
      <label>
        {MOCK_FIELD_LABEL}
        <input />
      </label>
    </RevealingSwitchField>
  );
};

describe(`<${RevealingSwitchField.name}/>`, () => {
  let user: UserEvent;
  let switchButton: HTMLElement;

  beforeEach(() => {
    user = userEvent.setup();
    renderWithIntl(<StatefulRevealingSwitch />);
    switchButton = screen.getByRole('button', SWITCH_NAME);
  });

  it('shows its fields only while the switch is on', async () => {
    const hiddenField = screen.queryByRole('textbox', FIELD_NAME);

    await user.click(switchButton);
    const shownField = screen.getByRole('textbox', FIELD_NAME);

    expect(hiddenField).not.toBeInTheDocument();
    expect(shownField).toBeVisible();
  });

  it('points the switch at the fields it reveals', () => {
    const fields = screen.getByTestId(REVEALED_FIELDS_TEST_ID);

    expect(switchButton).toHaveAttribute(ARIA_ATTRIBUTE.CONTROLS, fields.id);
  });

  it('shows what was typed after the switch is turned off and on again', async () => {
    await user.click(switchButton);
    const field = screen.getByRole('textbox', FIELD_NAME);
    await user.type(field, MOCK_TYPED);
    await user.click(switchButton);
    await user.click(switchButton);
    const shownField = screen.getByRole('textbox', FIELD_NAME);

    expect(shownField).toHaveValue(MOCK_TYPED);
  });
});
