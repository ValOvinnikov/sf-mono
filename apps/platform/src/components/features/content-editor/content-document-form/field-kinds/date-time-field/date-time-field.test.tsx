import { faker } from '@faker-js/faker';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_FIELD_KIND_ACCESS,
  mockFieldKindCopy,
} from '@platform/testing/content-editor/field-kind-fixtures';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { field, rule } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { useState } from 'react';

import { DateTimeField } from './date-time-field';

faker.seed(8419);

const {
  dateLabel: DATE,
  timeLabel: TIME,
  clear: CLEAR,
} = messages.contentDocumentForm;
const MOCK_LABEL = faker.lorem.words(2);
const MOCK_HINT = faker.lorem.sentence();
const MOCK_LOCK_REASON = faker.lorem.sentence();
const MOCK_ERROR = faker.lorem.sentence();
const MOCK_DATE = '2026-12-04';
const MOCK_TIME = '09:00';
const MOCK_MOMENT = new Date(2026, 11, 4, 9, 0).toISOString();
const MOCK_START_OF_DAY = new Date(2026, 11, 4).toISOString();
const MOCK_FIELD_NAME = 'publishedAt';
const OPTIONAL_FIELD = field.datetime(MOCK_FIELD_NAME);
const REQUIRED_FIELD = field.datetime(MOCK_FIELD_NAME, {
  rules: [rule.required()],
});
const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const TIME_ZONE_HINT = messages.contentDocumentForm.timeZoneHint.replace(
  '{zone}',
  TIME_ZONE,
);

const MOCK_COPY = mockFieldKindCopy({ label: MOCK_LABEL, hint: MOCK_HINT });

const handleChange = vi.fn();

type THarnessProps = Partial<Omit<TFieldKindProps, 'access'>> &
  Partial<TFieldKindProps['access']>;

const Harness = ({
  field: harnessField = OPTIONAL_FIELD,
  value: initialValue,
  copy = MOCK_COPY,
  isReadOnly = false,
  lockReason,
}: THarnessProps) => {
  const [value, setValue] = useState<TMaybeUndefined<unknown>>(initialValue);

  return (
    <DateTimeField
      path={[MOCK_FIELD_NAME]}
      field={harnessField}
      value={value}
      onChange={(next) => {
        handleChange(next);
        setValue(next);
      }}
      copy={copy}
      access={{ ...MOCK_FIELD_KIND_ACCESS, isReadOnly, lockReason }}
    />
  );
};

const setup = (props: THarnessProps = {}) =>
  renderWithIntl(<Harness {...props} />);

describe(`<${DateTimeField.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    handleChange.mockReset();
  });

  describe('when empty', () => {
    let dateInput: HTMLElement;
    let timeInput: HTMLElement;

    beforeEach(() => {
      setup();
      dateInput = screen.getByLabelText(DATE);
      timeInput = screen.getByLabelText(TIME);
    });

    it('names the pair by its label and each control by its part', () => {
      const group = screen.getByRole('group', { name: MOCK_LABEL });

      expect(group).toContainElement(dateInput);
      expect(group).toContainElement(timeInput);
    });

    it('describes both controls with the hint and the time zone', () => {
      expect(dateInput).toHaveAccessibleDescription(
        `${MOCK_HINT} ${TIME_ZONE_HINT}`,
      );
      expect(timeInput).toHaveAccessibleDescription(
        `${MOCK_HINT} ${TIME_ZONE_HINT}`,
      );
    });

    it('stores the chosen day and time as one moment', async () => {
      await user.type(timeInput, MOCK_TIME);
      await user.type(dateInput, MOCK_DATE);

      expect(handleChange).toHaveBeenLastCalledWith(MOCK_MOMENT);
    });

    it('keeps a day chosen without a time at the start of that day', async () => {
      await user.type(dateInput, MOCK_DATE);

      expect(handleChange).toHaveBeenLastCalledWith(MOCK_START_OF_DAY);
    });
  });

  describe('with a stored moment', () => {
    describe('on an optional field', () => {
      beforeEach(() => {
        setup({ value: MOCK_MOMENT });
      });

      it('shows it as its day and time', () => {
        const dateInput = screen.getByLabelText(DATE);
        const timeInput = screen.getByLabelText(TIME);

        expect(dateInput).toHaveValue(MOCK_DATE);
        expect(timeInput).toHaveValue(MOCK_TIME);
      });

      it('empties the field when cleared', async () => {
        const clearButton = screen.getByRole('button', { name: CLEAR });

        await user.click(clearButton);
        const dateInput = screen.getByLabelText(DATE);

        expect(handleChange).toHaveBeenLastCalledWith(undefined);
        expect(dateInput).toHaveValue('');
      });
    });

    it('offers no clear on a required field', () => {
      setup({ field: REQUIRED_FIELD, value: MOCK_MOMENT });

      const clearButton = screen.queryByRole('button', { name: CLEAR });

      expect(clearButton).not.toBeInTheDocument();
    });

    it.each([
      { state: 'read-only', props: { isReadOnly: true } },
      { state: 'locked', props: { lockReason: MOCK_LOCK_REASON } },
    ])('shows it and offers no change when $state', ({ props }) => {
      setup({ value: MOCK_MOMENT, ...props });

      const dateInput = screen.getByLabelText(DATE);
      const timeInput = screen.getByLabelText(TIME);
      const clearButton = screen.queryByRole('button', { name: CLEAR });

      expect(dateInput).toHaveValue(MOCK_DATE);
      expect(dateInput).toHaveAttribute('readonly');
      expect(timeInput).toHaveAttribute('readonly');
      expect(clearButton).not.toBeInTheDocument();
    });
  });

  it('marks both controls invalid with the field’s problem', () => {
    setup({ copy: { ...MOCK_COPY, error: MOCK_ERROR } });

    const dateInput = screen.getByLabelText(DATE);
    const timeInput = screen.getByLabelText(TIME);
    const problem = screen.getByText(MOCK_ERROR);

    expect(dateInput).toBeInvalid();
    expect(timeInput).toBeInvalid();
    expect(problem).toBeVisible();
  });
});
