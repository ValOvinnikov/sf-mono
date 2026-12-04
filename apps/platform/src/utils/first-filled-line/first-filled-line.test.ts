import { mockLocalizedString } from '@platform/testing/content-editor/fixtures';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import {
  FIELD_DISPLAY,
  LINK_TYPE,
  LOCALE_ISO_CODES,
} from '@shinefold/config/constants';
import { field, type TNamedField } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import {
  firstFilledLine,
  type TFirstFilledLineScope,
} from './first-filled-line';

const lineFaker = createMockFaker(8849);
const MOCK_OWNER_KEY = 'mockOwner';
const MOCK_FIRST_LINE = lineFaker.lorem.sentence();
const MOCK_SECOND_LINE = lineFaker.lorem.sentence();
const MOCK_OPTION_NAME = lineFaker.lorem.word();
const TITLE = 'title';
const NOTES = 'notes';
const CHOICE = 'choice';
const GROUP = 'group';
const LOCALIZED_TITLE = 'localizedTitle';

const titleField = field.string(TITLE);
const notesField = field.text(NOTES);
const choiceField = field.string(CHOICE, {
  options: LINK_TYPE,
  display: FIELD_DISPLAY.DROPDOWN,
});

let scope: TFirstFilledLineScope;

const readLine = (fields: readonly TNamedField[], value: unknown) =>
  firstFilledLine({ fields, copyKey: MOCK_OWNER_KEY, value }, scope);

beforeEach(() => {
  scope = {
    language: LOCALE_ISO_CODES.EN,
    isHidden: () => false,
    optionName: vi.fn(() => MOCK_OPTION_NAME),
  };
});

describe(firstFilledLine, () => {
  it('reads the first line of the first filled field, across \\r\\n breaks', () => {
    const line = readLine([titleField, notesField], {
      [TITLE]: ' ',
      [NOTES]: `${MOCK_FIRST_LINE}\r\n${MOCK_SECOND_LINE}`,
    });

    expect(line).toBe(MOCK_FIRST_LINE);
  });

  it('names a chosen option by its label', () => {
    const line = readLine([choiceField], { [CHOICE]: LINK_TYPE.INTERNAL });

    expect(line).toBe(MOCK_OPTION_NAME);
    expect(scope.optionName).toHaveBeenCalledWith(
      choiceField,
      contentFieldCopyKey(MOCK_OWNER_KEY, CHOICE),
      LINK_TYPE.INTERNAL,
    );
  });

  it('reads a localized value in the form’s language', () => {
    const localizedField = field.localized(LOCALIZED_TITLE, field.string());

    const line = readLine([localizedField], {
      [LOCALIZED_TITLE]: mockLocalizedString(MOCK_FIRST_LINE),
    });

    expect(line).toBe(MOCK_FIRST_LINE);
  });

  it('reads a group’s fields before the fields after it', () => {
    const groupField = field.object(GROUP, { fields: [notesField] });

    const line = readLine([groupField, titleField], {
      [GROUP]: { [NOTES]: MOCK_FIRST_LINE },
      [TITLE]: MOCK_SECOND_LINE,
    });

    expect(line).toBe(MOCK_FIRST_LINE);
  });

  it('skips a hidden field', () => {
    scope.isHidden = (candidate) => candidate === titleField;

    const line = readLine([titleField, notesField], {
      [TITLE]: MOCK_FIRST_LINE,
      [NOTES]: MOCK_SECOND_LINE,
    });

    expect(line).toBe(MOCK_SECOND_LINE);
  });

  it('finds nothing when every field is empty', () => {
    const line = readLine([titleField, notesField], { [TITLE]: '' });

    expect(line).toBeUndefined();
  });
});
