import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { customRender, screen } from '@platform/testing/custom-render';
import { field } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent from '@testing-library/user-event';

import { BooleanField } from './boolean-field';

const faker = createMockFaker(8423);

const MOCK_LABEL = faker.lorem.words(2);
const MOCK_DEPENDENT = faker.lorem.words(3);
const MOCK_LOCK_REASON = faker.lorem.sentence();
const SWITCH_NAME = { name: MOCK_LABEL };
const MOCK_FIELD_NAME = 'isShown';

const onChange = vi.fn();

const setup = customRender(BooleanField, {
  path: [MOCK_FIELD_NAME],
  field: field.boolean(MOCK_FIELD_NAME),
  value: true,
  onChange,
  copy: {
    label: MOCK_LABEL,
    hint: undefined,
    error: undefined,
    warning: undefined,
    optionName: (value: string) => value,
  },
  access: { isReadOnly: false, lockReason: undefined, describedBy: undefined },
});

describe(`<${BooleanField.name}/>`, () => {
  it('leaves a switch no field depends on without an expanded state', () => {
    setup();

    const toggle = screen.getByRole('switch', SWITCH_NAME);

    expect(toggle).not.toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED);
  });

  it('announces that the fields depending on it are shown', () => {
    setup({ dependentFields: <p>{MOCK_DEPENDENT}</p> });

    const toggle = screen.getByRole('switch', SWITCH_NAME);
    const dependent = screen.getByText(MOCK_DEPENDENT);

    expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.EXPANDED, String(true));
    expect(dependent).toBeVisible();
  });

  it('keeps the fields depending on a locked switch as they are', async () => {
    setup({
      dependentFields: <p>{MOCK_DEPENDENT}</p>,
      access: {
        isReadOnly: false,
        lockReason: MOCK_LOCK_REASON,
        describedBy: undefined,
      },
    });
    const toggle = screen.getByRole('switch', SWITCH_NAME);

    await userEvent.click(toggle);
    const dependent = screen.getByText(MOCK_DEPENDENT);

    expect(onChange).not.toHaveBeenCalled();
    expect(dependent).toBeVisible();
  });
});
