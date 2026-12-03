import {
  LOCALE_BCP47_TAGS,
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config';
import {
  BYTES_PER_GB,
  BYTES_PER_KB,
  BYTES_PER_MB,
} from '@shinefold/config/constants';

const KILOBYTES = { unit: 'kilobyte', perUnit: BYTES_PER_KB };

const BYTE_UNITS = [
  { unit: 'gigabyte', perUnit: BYTES_PER_GB },
  { unit: 'megabyte', perUnit: BYTES_PER_MB },
  KILOBYTES,
];

export const formatByteSize = (
  bytes: number,
  locale: TLocaleIsoCode = LOCALE_ISO_CODES.EN,
): string => {
  const { unit, perUnit } =
    BYTE_UNITS.find((candidate) => bytes >= candidate.perUnit) ?? KILOBYTES;

  return new Intl.NumberFormat(LOCALE_BCP47_TAGS[locale], {
    style: 'unit',
    unit,
    maximumFractionDigits: 1,
  }).format(bytes / perUnit);
};
