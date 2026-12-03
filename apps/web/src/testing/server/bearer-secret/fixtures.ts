import type { TMaybeUndefined } from '@shinefold/config';
import { HTTP_METHOD } from '@shinefold/config/constants';
import { isUndefined } from '@shinefold/utils/primitives';

export type TMockBearerRequestInput = {
  url: string;
  authorization: TMaybeUndefined<string>;
  body?: string;
};

export const toBearerAuthorization = (secret: string): string =>
  `Bearer ${secret}`;

export const mockBearerRequest = ({
  url,
  authorization,
  body,
}: TMockBearerRequestInput): Request =>
  new Request(url, {
    method: HTTP_METHOD.POST,
    headers: isUndefined(authorization) ? {} : { authorization },
    body,
  });
