import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import { field, type TFieldScope } from '@shinefold/config/content-model';

import { shownFields, isFieldLabelHidden } from './group-field-label';

const MOCK_GROUP_LABEL = 'Heading';
const MOCK_OTHER_LABEL = 'Supporting text';
const MOCK_SWITCH_NAME = 'hasNote';
const MOCK_NOTE_NAME = 'note';

const isSwitchOff = ({ parent }: TFieldScope) =>
  parent[MOCK_SWITCH_NAME] !== true;

const MOCK_FIELDS = [
  field.boolean(MOCK_SWITCH_NAME),
  field.string(MOCK_NOTE_NAME, { isHidden: isSwitchOff }),
  field.string('neverShown', { isHidden: true }),
];

describe(shownFields, () => {
  it.each([
    { isOn: true, expected: [MOCK_SWITCH_NAME, MOCK_NOTE_NAME] },
    { isOn: false, expected: [MOCK_SWITCH_NAME] },
  ])(
    'keeps only the fields the group shows, when its switch is on: $isOn',
    ({ isOn, expected }) => {
      const names = shownFields(MOCK_FIELDS, {
        document: {},
        value: { [MOCK_SWITCH_NAME]: isOn },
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
      label: MOCK_GROUP_LABEL,
      isOnlyShownField: false,
      expected: true,
    },
    {
      when: 'it is the only field its group shows',
      label: MOCK_OTHER_LABEL,
      isOnlyShownField: true,
      expected: true,
    },
    {
      when: 'its group shows other fields under another heading',
      label: MOCK_OTHER_LABEL,
      isOnlyShownField: false,
      expected: false,
    },
  ])(
    'hides a field’s label when $when: $expected',
    ({ label, isOnlyShownField, expected }) => {
      const isHidden = isFieldLabelHidden(label, {
        label: MOCK_GROUP_LABEL,
        isOnlyShownField,
      });

      expect(isHidden).toBe(expected);
    },
  );

  it('keeps the label of a field outside any group', () => {
    const isHidden = isFieldLabelHidden(MOCK_GROUP_LABEL, undefined);

    expect(isHidden).toBe(false);
  });
});
