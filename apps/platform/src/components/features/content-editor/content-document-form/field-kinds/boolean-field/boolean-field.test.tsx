import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  MOCK_FIELD_KIND_ACCESS,
  mockFieldKindCopy,
} from '@platform/testing/content-editor/field-kind-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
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

const setup = (overrides: Partial<TFieldKindProps> = {}) =>
  renderInContentDocumentForm(
    <BooleanField
      path={[MOCK_FIELD_NAME]}
      field={field.boolean(MOCK_FIELD_NAME)}
      value={true}
      onChange={onChange}
      copy={mockFieldKindCopy({ label: MOCK_LABEL })}
      access={MOCK_FIELD_KIND_ACCESS}
      {...overrides}
    />,
  );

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
      access: { ...MOCK_FIELD_KIND_ACCESS, lockReason: MOCK_LOCK_REASON },
    });
    const toggle = screen.getByRole('switch', SWITCH_NAME);

    await userEvent.click(toggle);
    const dependent = screen.getByText(MOCK_DEPENDENT);

    expect(onChange).not.toHaveBeenCalled();
    expect(dependent).toBeVisible();
  });

  it('shows an unsaved default-on switch as on, with its dependents', () => {
    setup({
      field: field.boolean(MOCK_FIELD_NAME, { default: true }),
      value: undefined,
      dependentFields: <p>{MOCK_DEPENDENT}</p>,
    });

    const toggle = screen.getByRole('switch', SWITCH_NAME);
    const dependent = screen.getByText(MOCK_DEPENDENT);

    expect(toggle).toBeChecked();
    expect(dependent).toBeVisible();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reads an unsaved switch with no default as off', () => {
    setup({ value: undefined });

    const toggle = screen.getByRole('switch', SWITCH_NAME);

    expect(toggle).not.toBeChecked();
  });

  it('keeps a saved off over a default of on', () => {
    setup({
      field: field.boolean(MOCK_FIELD_NAME, { default: true }),
      value: false,
    });

    const toggle = screen.getByRole('switch', SWITCH_NAME);

    expect(toggle).not.toBeChecked();
  });

  it('reads off while locked, since a locked switch has no effect', () => {
    setup({
      access: { ...MOCK_FIELD_KIND_ACCESS, lockReason: MOCK_LOCK_REASON },
    });

    const toggle = screen.getByRole('switch', SWITCH_NAME);

    expect(toggle).not.toBeChecked();
  });

  it('stores off when an unsaved switch that defaults to on is turned off', async () => {
    setup({
      field: field.boolean(MOCK_FIELD_NAME, { default: true }),
      value: undefined,
    });
    const toggle = screen.getByRole('switch', SWITCH_NAME);

    await userEvent.click(toggle);

    expect(onChange).toHaveBeenCalledWith(false);
  });
});
