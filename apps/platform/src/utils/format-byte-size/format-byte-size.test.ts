import { LOCALE_ISO_CODES } from '@shinefold/config';
import {
  BYTES_PER_GB,
  BYTES_PER_KB,
  BYTES_PER_MB,
} from '@shinefold/config/constants';

import { formatByteSize } from './format-byte-size';

describe(formatByteSize, () => {
  it.each([
    {
      scenario: 'under a kilobyte in kilobytes',
      bytes: BYTES_PER_KB / 2,
      label: '0.5 kB',
    },
    {
      scenario: 'under a megabyte in kilobytes',
      bytes: 512 * BYTES_PER_KB,
      label: '512 kB',
    },
    {
      scenario: 'under a gigabyte in megabytes',
      bytes: 2.5 * BYTES_PER_MB,
      label: '2.5 MB',
    },
    {
      scenario: 'a whole number of megabytes without a decimal',
      bytes: 10 * BYTES_PER_MB,
      label: '10 MB',
    },
    {
      scenario: 'from a gigabyte up in gigabytes',
      bytes: 5 * BYTES_PER_GB,
      label: '5 GB',
    },
  ])('names a size $scenario', ({ bytes, label }) => {
    expect(formatByteSize(bytes)).toBe(label);
  });

  it('writes the number the way the locale does', () => {
    expect(formatByteSize(2.5 * BYTES_PER_MB, LOCALE_ISO_CODES.DE)).toBe(
      '2,5 MB',
    );
  });
});
