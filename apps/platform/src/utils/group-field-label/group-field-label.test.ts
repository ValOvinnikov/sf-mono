import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import { field, type TFieldScope } from '@shinefold/config/content-model';

import { shownFields, isFieldLabelHidden } from './group-field-label';

const GROUP_LABEL = 'Heading';
const OTHER_LABEL = 'Supporting text';
const SWITCH_NAME = 'hasNote';

const isSwitchOff = ({ parent }: TFieldScope) => parent[SWITCH_NAME] !== true;

const MOCK_FIELDS = [
  field.boolean(SWITCH_NAME),
  field.string('note', { isHidden: isSwitchOff }),
  field.string('neverShown', { isHidden: true }),
];

describe(shownFields, () => {
  it.each([
    { isOn: true, expected: [SWITCH_NAME, 'note'] },
    { isOn: false, expected: [SWITCH_NAME] },
  ])(
    'keeps only the fields the group shows, when its switch is on: $isOn',
    ({ isOn, expected }) => {
      const names = shownFields(MOCK_FIELDS, {
        document: {},
        value: { [SWITCH_NAME]: isOn },
        context: MOCK_CONTENT_MODEL_CONTEXT,
      }).map(({ name }) => name);

      expect(names).toEqual(expected);
    },
  );
});

describe(isFieldLabelHidden, () => {
  it.each([
    {
      when: 'its label repeats the group’s heading',
      label: GROUP_LABEL,
      isOnlyShownField: false,
      expected: true,
    },
    {
      when: 'it is the only field its group shows',
      label: OTHER_LABEL,
      isOnlyShownField: true,
      expected: true,
    },
    {
      when: 'its group shows other fields under another heading',
      label: OTHER_LABEL,
      isOnlyShownField: false,
      expected: false,
    },
  ])(
    'hides a field’s label when $when: $expected',
    ({ label, isOnlyShownField, expected }) => {
      const isHidden = isFieldLabelHidden(label, {
        label: GROUP_LABEL,
        isOnlyShownField,
      });

      expect(isHidden).toBe(expected);
    },
  );

  it('keeps the label of a field outside any group', () => {
    const isHidden = isFieldLabelHidden(GROUP_LABEL, undefined);

    expect(isHidden).toBe(false);
  });
});
