import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import { field, type TFieldScope } from '@shinefold/config/content-model';

import { switchDependents, type TSwitchSiblings } from './switch-dependents';

const SWITCH_NAME = 'hasExtras';
const OTHER_SWITCH_NAME = 'isWide';
const DEPENDENT_NAME = 'extraTitle';
const GROUP_NAME = 'extras';

const isSwitchOff = ({ parent }: TFieldScope) => parent[SWITCH_NAME] !== true;
const isSwitchOn = ({ parent }: TFieldScope) => parent[SWITCH_NAME] === true;

const MOCK_FIELDS = [
  field.boolean(SWITCH_NAME),
  field.string(DEPENDENT_NAME, { isHidden: isSwitchOff }),
  field.string('extraNote', { isHidden: isSwitchOff }),
  field.string('compactNote', { isHidden: isSwitchOn }),
  field.string('alwaysShown'),
  field.string('neverShown', { isHidden: true }),
  field.string('elsewhere', { fieldset: 'other', isHidden: isSwitchOff }),
  field.boolean(OTHER_SWITCH_NAME),
];

const mockSiblings = (
  overrides: Partial<TSwitchSiblings> = {},
): TSwitchSiblings => ({
  document: {},
  context: MOCK_CONTENT_MODEL_CONTEXT,
  parentSteps: [],
  fields: MOCK_FIELDS,
  ...overrides,
});

describe(switchDependents, () => {
  it.each([{ isOn: true }, { isOn: false }])(
    'groups under a switch the card’s fields shown only while it is on, when it is on: $isOn',
    ({ isOn }) => {
      const dependents = switchDependents(
        mockSiblings({ document: { [SWITCH_NAME]: isOn } }),
      );

      expect(dependents).toEqual({
        [SWITCH_NAME]: [DEPENDENT_NAME, 'extraNote'],
        [OTHER_SWITCH_NAME]: [],
      });
    },
  );

  it('finds the dependents of a switch inside a nested object', () => {
    const dependents = switchDependents(
      mockSiblings({
        document: { [GROUP_NAME]: { [SWITCH_NAME]: false } },
        parentSteps: [{ name: GROUP_NAME }],
        fields: MOCK_FIELDS.slice(0, 2),
      }),
    );

    expect(dependents).toEqual({ [SWITCH_NAME]: [DEPENDENT_NAME] });
  });

  it('finds a dependent whose condition reads the whole document', () => {
    const dependents = switchDependents(
      mockSiblings({
        fields: [
          field.boolean(SWITCH_NAME),
          field.string(DEPENDENT_NAME, {
            isHidden: ({ document }) => document[SWITCH_NAME] !== true,
          }),
        ],
      }),
    );

    expect(dependents).toEqual({ [SWITCH_NAME]: [DEPENDENT_NAME] });
  });
});
