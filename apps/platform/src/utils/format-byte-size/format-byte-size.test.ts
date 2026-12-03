import { LOCALE_ISO_CODES } from '@shinefold/config';
import {
  BYTES_PER_GB,
  BYTES_PER_KB,
  BYTES_PER_MB,
} from '@shinefold/config/constants';

import { formatByteSize } from './format-byte-size';

describe(formatByteSize, () => {
  it('names a size under a megabyte in kilobytes', () => {
    expect(formatByteSize(512 * BYTES_PER_KB, LOCALE_ISO_CODES.EN)).toBe(
      '512 kB',
    );
  });

  it('names a size under a gigabyte in megabytes, to one decimal', () => {
    expect(formatByteSize(2.5 * BYTES_PER_MB, LOCALE_ISO_CODES.EN)).toBe(
      '2.5 MB',
    );
  });

  it('names a size from a gigabyte up in gigabytes', () => {
    expect(formatByteSize(5 * BYTES_PER_GB, LOCALE_ISO_CODES.EN)).toBe('5 GB');
  });

  it('keeps a size under a kilobyte in kilobytes', () => {
    expect(formatByteSize(BYTES_PER_KB / 2, LOCALE_ISO_CODES.EN)).toBe(
      '0.5 kB',
    );
  });

  it('writes the number the way the locale does', () => {
    expect(formatByteSize(2.5 * BYTES_PER_MB, LOCALE_ISO_CODES.DE)).toBe(
      '2,5 MB',
    );
  });
});
