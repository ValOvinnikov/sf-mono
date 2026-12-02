import { URI_SCHEME } from '@shinefold/config/constants';

export const WEB_URI_SCHEMES: readonly string[] = [
  URI_SCHEME.HTTP,
  URI_SCHEME.HTTPS,
];

export const hasUriScheme = (
  value: string,
  schemes: readonly string[] = WEB_URI_SCHEMES,
): boolean =>
  URL.canParse(value) &&
  schemes.includes(new URL(value).protocol.replace(/:$/, ''));
