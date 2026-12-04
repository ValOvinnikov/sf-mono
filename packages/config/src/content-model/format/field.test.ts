import { faker } from '@faker-js/faker';

import { FIELD_DISPLAY } from '@shinefold/config/constants';

import { field } from './field';

faker.seed(8903);

const MOCK_OPTION = faker.lorem.word().toUpperCase();
const MOCK_OPTIONS = { [MOCK_OPTION]: MOCK_OPTION };

describe('field.string', () => {
  it('keeps the options of a nameless string and gives it no name', () => {
    const nameless = field.string({
      options: MOCK_OPTIONS,
      display: FIELD_DISPLAY.DROPDOWN,
    });

    expect(nameless).toMatchObject({ options: MOCK_OPTIONS });
    expect(nameless).not.toHaveProperty('name');
  });
});
