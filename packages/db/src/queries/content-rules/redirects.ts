import {
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

import { listOtherDocumentsOfType } from './current-documents';
import { languageOrNone } from './document-fields';
import { isAtOrBeneathPath } from './site-path';

export const REDIRECT_TYPE = 'redirect';

export type TRedirect = {
  source: TMaybeUndefined<string>;
  destination: TMaybeUndefined<string>;
  isPrefix: boolean;
};

export function readRedirectAddress(
  document: TContentDocument,
  field: string,
): TMaybeUndefined<string> {
  const address = document[field];

  return isString(address) && address ? address : undefined;
}

export function toRedirect(document: TContentDocument): TRedirect {
  return {
    source: readRedirectAddress(document, REDIRECT_SOURCE_FIELD),
    destination: readRedirectAddress(document, REDIRECT_DESTINATION_FIELD),
    isPrefix: document[REDIRECT_IS_PREFIX_FIELD] === true,
  };
}

export function isSentTo(
  { destination }: TRedirect,
  address: string,
  isPrefix: boolean,
): boolean {
  if (!destination) return false;

  return isPrefix
    ? isAtOrBeneathPath(destination, address)
    : destination === address;
}

export function isRedirectedBy(
  address: string,
  { source, isPrefix }: TRedirect,
): boolean {
  if (!source) return false;

  return isPrefix ? isAtOrBeneathPath(address, source) : address === source;
}

export async function listOtherRedirectsInLanguage(
  tenantId: string,
  document: TContentDocument,
): Promise<TRedirect[]> {
  const { language } = document;

  if (!isString(language)) return [];

  const others = await listOtherDocumentsOfType(tenantId, document);

  return others
    .filter((other) => languageOrNone(other) === language)
    .map(toRedirect);
}
