import { BYTES_PER_MB } from '@shinefold/config/constants';

import { formatMegabytes } from './format-megabytes';

describe(formatMegabytes, () => {
  it.each([
    { bytes: 10 * BYTES_PER_MB, label: '10.0 MB' },
    { bytes: BYTES_PER_MB / 2, label: '0.5 MB' },
  ])('labels $bytes bytes as $label', ({ bytes, label }) => {
    expect(formatMegabytes(bytes)).toBe(label);
  });
});
