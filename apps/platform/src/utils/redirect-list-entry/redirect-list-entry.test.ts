import {
  MOCK_REDIRECT_DESTINATION,
  mockRedirectValues,
} from '@platform/testing/content-editor/redirect-fixtures';
import { REDIRECT_STATUS } from '@shinefold/config/constants';
import {
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_STATUS_FIELD,
} from '@shinefold/config/content-model';

import { toRedirectListEntry } from './redirect-list-entry';

describe(toRedirectListEntry, () => {
  it('reads a manual redirect’s destination, kind and sub-pages', () => {
    const entry = toRedirectListEntry({
      values: mockRedirectValues({
        [REDIRECT_IS_PREFIX_FIELD]: true,
        [REDIRECT_STATUS_FIELD]: REDIRECT_STATUS.TEMPORARY,
      }),
    });

    expect(entry).toEqual({
      to: MOCK_REDIRECT_DESTINATION,
      isPrefix: true,
      status: REDIRECT_STATUS.TEMPORARY,
      isAutomatic: false,
    });
  });

  it('marks a redirect the site made itself as automatic', () => {
    const entry = toRedirectListEntry({
      values: mockRedirectValues({ [REDIRECT_IS_AUTOMATIC_FIELD]: true }),
    });

    expect(entry.isAutomatic).toBe(true);
  });

  it('reads a draft with no values as a permanent redirect going nowhere yet', () => {
    const entry = toRedirectListEntry({ values: undefined });

    expect(entry).toEqual({
      to: undefined,
      isPrefix: false,
      status: REDIRECT_STATUS.PERMANENT,
      isAutomatic: false,
    });
  });

  it('ignores a destination that is not text', () => {
    const entry = toRedirectListEntry({
      values: mockRedirectValues({ [REDIRECT_DESTINATION_FIELD]: 1 }),
    });

    expect(entry.to).toBeUndefined();
  });
});
