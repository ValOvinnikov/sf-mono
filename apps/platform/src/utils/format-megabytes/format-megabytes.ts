import { BYTES_PER_MB } from '@shinefold/config/constants';

export const formatMegabytes = (bytes: number): string =>
  `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
