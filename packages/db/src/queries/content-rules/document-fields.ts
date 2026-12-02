import {
  isLocaleIsoCode,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

const NONE = '';

export function languageOr(
  document: TContentDocument,
  fallback: string,
): string {
  return isString(document.language) ? document.language : fallback;
}

export function languageOrNone(document: TContentDocument): string {
  return languageOr(document, NONE);
}

export function localeOr(
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): TLocaleIsoCode {
  const language = languageOr(document, defaultLanguage);

  return isLocaleIsoCode(language) ? language : defaultLanguage;
}

export function readReferenceId(value: unknown): TMaybeUndefined<string> {
  const ref = isPlainObject(value) ? value['_ref'] : undefined;

  return isString(ref) ? ref : undefined;
}

export function readReferenceIdOrNone(value: unknown): string {
  return readReferenceId(value) ?? NONE;
}

export function readPublishedReferenceIdOrNone(value: unknown): string {
  return toPublishedId(readReferenceIdOrNone(value));
}

export function readSlug(document: TContentDocument): TMaybeUndefined<string> {
  const { slug } = document;
  const current = isPlainObject(slug) ? slug['current'] : undefined;

  return isString(current) ? current : undefined;
}
