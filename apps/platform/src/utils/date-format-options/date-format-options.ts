export const DAY_MONTH_LONG_UTC = {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
} as const satisfies Intl.DateTimeFormatOptions;

export const DAY_MONTH_SHORT = {
  day: 'numeric',
  month: 'short',
} as const satisfies Intl.DateTimeFormatOptions;

export const DAY_MONTH_YEAR_SHORT = {
  ...DAY_MONTH_SHORT,
  year: 'numeric',
} as const satisfies Intl.DateTimeFormatOptions;

export const DAY_MONTH_SHORT_UTC = {
  ...DAY_MONTH_SHORT,
  timeZone: 'UTC',
} as const satisfies Intl.DateTimeFormatOptions;

export const DAY_MONTH_YEAR_SHORT_UTC = {
  ...DAY_MONTH_YEAR_SHORT,
  timeZone: 'UTC',
} as const satisfies Intl.DateTimeFormatOptions;

export const HOUR_MINUTE = {
  hour: 'numeric',
  minute: '2-digit',
} as const satisfies Intl.DateTimeFormatOptions;

export const HOUR_MINUTE_UTC = {
  ...HOUR_MINUTE,
  timeZone: 'UTC',
} as const satisfies Intl.DateTimeFormatOptions;

export const PUBLISH_DATE_FORMAT = {
  ...DAY_MONTH_SHORT_UTC,
  ...HOUR_MINUTE,
} as const satisfies Intl.DateTimeFormatOptions;
