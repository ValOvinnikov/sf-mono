import { findContentType } from '@shinefold/config/content-model/registry';
import { isOneOf } from '@shinefold/utils/primitives';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  type TDocumentKind,
} from '@shinefold/config/constants';

const PERMANENT_DOCUMENT_KINDS = [
  DOCUMENT_KIND.SINGLETON,
  DOCUMENT_KIND.ONE_PER_LANGUAGE,
] as const satisfies readonly TDocumentKind[];

export const isPermanentContentType = (typeName: string): boolean => {
  const type = findContentType(typeName);

  return (
    type?.kind === CONTENT_TYPE_KIND.DOCUMENT &&
    isOneOf(PERMANENT_DOCUMENT_KINDS, type.documentKind)
  );
};
