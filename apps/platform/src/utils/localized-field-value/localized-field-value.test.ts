import { field } from '@shinefold/config/content-model';
import { headingTextType } from '@shinefold/config/content-model/rich-text/listed-text';

import { toLocalizedEntryType } from './localized-field-value';

describe(toLocalizedEntryType, () => {
  it('names a rich-text entry after its rich-text type', () => {
    const entryType = toLocalizedEntryType(
      field.richText('heading', { type: headingTextType.name }),
    );

    expect(entryType).toBe('internationalizedArrayHeadingTextValue');
  });

  it('names no entry for a kind that is never localized', () => {
    const entryType = toLocalizedEntryType(field.number('count'));

    expect(entryType).toBe('');
  });
});
