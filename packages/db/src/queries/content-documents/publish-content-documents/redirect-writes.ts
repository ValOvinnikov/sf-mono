import type { TRedirectStatus } from '@shinefold/config/constants';
import {
  LANGUAGE_FIELD,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_SOURCE_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TContentDocument } from '@shinefold/config/types';
import type { TContentDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { REDIRECT_TYPE } from '@shinefold/db/queries/content-rules/redirects';

export type TRedirectToCreate = {
  id: string;
  language: string;
  source: string;
  destination: string;
  isPrefix: boolean;
  status: TRedirectStatus;
  isAutomatic: boolean;
};

export type TRedirectDestinationChange = TContentDocumentAtRevision & {
  destination: string;
};

export type TRedirectWrites = {
  create: readonly TRedirectToCreate[];
  update: readonly TRedirectDestinationChange[];
  remove: readonly TContentDocumentAtRevision[];
};

export const NO_REDIRECT_WRITES: TRedirectWrites = {
  create: [],
  update: [],
  remove: [],
};

export function toRedirectDocument({
  id,
  language,
  source,
  destination,
  isPrefix,
  status,
  isAutomatic,
}: TRedirectToCreate): TContentDocument {
  return {
    _id: id,
    _type: REDIRECT_TYPE,
    [LANGUAGE_FIELD]: language,
    [REDIRECT_SOURCE_FIELD]: source,
    [REDIRECT_DESTINATION_FIELD]: destination,
    [REDIRECT_IS_PREFIX_FIELD]: isPrefix,
    status,
    [REDIRECT_IS_AUTOMATIC_FIELD]: isAutomatic,
  };
}

export function listedRedirects({
  update,
  remove,
}: TRedirectWrites): TContentDocumentAtRevision[] {
  return [...update, ...remove].map(({ id, revision }) => ({ id, revision }));
}
