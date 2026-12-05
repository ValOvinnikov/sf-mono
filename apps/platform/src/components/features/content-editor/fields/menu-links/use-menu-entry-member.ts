import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { contentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import type { TListRowMember } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { MENU_LINK_DESTINATION } from '@platform/constants/menu-items';
import { findContentFieldProblem } from '@platform/utils/content-field-problem/content-field-problem';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TMenuItem } from '@platform/utils/menu-items/menu-items';
import {
  menuLinkRow,
  type TMenuLinkRow,
} from '@platform/utils/menu-items/menu-link-row';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { ICONS } from '@shinefold/config';
import type { TContentPath } from '@shinefold/config/content-model';
import { hasArrayGotItems, isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useMenuLinks } from './menu-links-context';

type TMenuEntryCopy = Pick<TListRowMember, 'detail' | 'detailIcon' | 'problem'>;

export const useMenuEntryMember = (
  memberPathOf: (key: string) => TContentPath,
) => {
  const t = useTranslations('navigationEditor');
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const { language, problems } = useContentDocumentForm();
  const { links, pages } = useMenuLinks();

  const destinationCopy = ({
    destination: { kind, pageTitle },
  }: TMenuLinkRow): TMenuEntryCopy => {
    switch (kind) {
      case MENU_LINK_DESTINATION.SITE_PAGE:
        return {
          detail: t('goesToPage', { title: pageTitle ?? '' }),
          detailIcon: undefined,
          problem: undefined,
        };
      case MENU_LINK_DESTINATION.WEB_ADDRESS:
        return {
          detail: t('webAddress'),
          detailIcon: ICONS.EXTERNAL_LINK,
          problem: undefined,
        };
      case MENU_LINK_DESTINATION.DELETED_PAGE:
        return { detail: undefined, problem: t('pageDeleted') };
      default:
        return { detail: undefined, problem: undefined };
    }
  };

  return ({ key, linkId, subItems = [] }: TMenuItem): TListRowMember => {
    const row = menuLinkRow(
      linkId ? links[linkId] : undefined,
      pages,
      language,
    );
    const copy = destinationCopy(row);
    const problem = findContentFieldProblem(problems, memberPathOf(key), false);

    return {
      key,
      title:
        row.label ?? untitledContentTitle(tEditor, tModel, LINK_DOCUMENT_TYPE),
      badge: undefined,
      ...copy,
      ...(hasArrayGotItems(subItems) && {
        detail: t('itemsUnder', { count: subItems.length }),
        detailIcon: undefined,
      }),
      problem:
        copy.problem ??
        (problem &&
          contentProblemMessage(
            tModel,
            contentFieldCopyKey(
              LINK_DOCUMENT_TYPE,
              problem.path.findLast(isString) ?? '',
            ),
            problem,
          )),
    };
  };
};
