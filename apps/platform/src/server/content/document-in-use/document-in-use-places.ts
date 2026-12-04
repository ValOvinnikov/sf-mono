import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import { revealedFieldPath } from '@platform/utils/content-field-reveal/content-field-reveal';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import {
  CONTENT_TYPE_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { uniqueBy } from 'remeda';

import { strongReferencePaths } from './strong-reference-paths';

export type TDocumentInUsePlace = {
  documentId: string;
  type: string;
  section: TMaybeUndefined<TEditableContentSection>;
  title: TMaybeUndefined<string>;
  fieldCopyKey: TMaybeUndefined<string>;
  fieldPath: string;
};

export const documentInUsePlaces = (
  copies: readonly TContentDocument[],
  documentId: string,
  defaultLanguage: TLocaleIsoCode,
): TDocumentInUsePlace[] =>
  uniqueBy(
    copies.flatMap((copy) => {
      const type = findContentType(copy._type);
      if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return [];

      const title = contentDocumentTitle(
        copy,
        contentRowLanguage(copy.language, defaultLanguage),
      );

      return strongReferencePaths(copy, documentId).map((path) => {
        const fieldPath = revealedFieldPath(type, copy, path);

        return {
          documentId: copy._id,
          type: type.name,
          section: contentSectionOfType(type.name),
          title,
          fieldCopyKey: contentFieldAt(type, fieldPath, copy)?.copyKey,
          fieldPath: toContentPathKey(fieldPath),
        };
      });
    }),
    ({ documentId: referrerId, fieldPath }) => `${referrerId}:${fieldPath}`,
  );
