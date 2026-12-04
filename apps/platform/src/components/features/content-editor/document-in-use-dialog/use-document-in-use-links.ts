import { usePathname } from '@platform/i18n/navigation';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import {
  contentEditorHref,
  contentFieldHref,
  contentSectionPathOf,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TDocumentInUseLink = {
  key: string;
  label: string;
  href: TMaybeUndefined<string>;
};

export const useDocumentInUseLinks = (
  places: readonly TDocumentInUsePlace[],
): TDocumentInUseLink[] => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const sectionPath = contentSectionPathOf(usePathname());

  const whereOf = ({ type, title }: TDocumentInUsePlace) => {
    const contentType = findContentType(type);
    const isSingleton =
      contentType?.kind === CONTENT_TYPE_KIND.DOCUMENT &&
      contentType.documentKind === DOCUMENT_KIND.SINGLETON;

    return isSingleton
      ? tModel(contentModelCopy.typeTitle(type))
      : (title ?? untitledContentTitle(tEditor, tModel, type));
  };

  return places.map((place) => {
    const { documentId, section, fieldCopyKey, fieldPath } = place;
    const where = whereOf(place);

    return {
      key: `${documentId}:${fieldPath}`,
      label: fieldCopyKey
        ? tEditor('inUse.place', {
            where,
            field: tModel(contentModelCopy.label(fieldCopyKey)),
          })
        : where,
      href:
        section &&
        contentFieldHref(
          contentEditorHref(sectionPath, section, documentId),
          fieldPath,
        ),
    };
  });
};
