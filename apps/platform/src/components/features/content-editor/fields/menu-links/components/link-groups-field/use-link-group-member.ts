import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TListRowMember } from '@platform/components/features/content-editor/fields/sortable-list-field';
import {
  LINK_GROUP_HEADING_FIELD,
  LINK_GROUP_LINKS_FIELD,
  LINK_GROUP_TYPE,
} from '@platform/utils/menu-items/footer-fields';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import {
  readLocalizedValue,
  type TContentPath,
  type TContentValue,
} from '@shinefold/config/content-model';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useEntryProblem } from '../../use-entry-problem';

export const useLinkGroupMember = (path: TContentPath) => {
  const t = useTranslations('footerEditor');
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const { language } = useContentDocumentForm();
  const problemOf = useEntryProblem();

  return (key: string, group: TContentValue): TListRowMember => {
    const heading = readLocalizedValue(
      group[LINK_GROUP_HEADING_FIELD],
      language,
    );

    return {
      key,
      title:
        isString(heading) && hasLength(heading)
          ? heading
          : untitledContentTitle(tEditor, tModel, LINK_GROUP_TYPE),
      detail: t('linkCount', {
        count: readReferenceMembers(group[LINK_GROUP_LINKS_FIELD]).length,
      }),
      badge: undefined,
      problem: problemOf([...path, { _key: key }], LINK_GROUP_TYPE),
    };
  };
};
