import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TListRowMember } from '@platform/components/features/content-editor/fields/sortable-list-field';
import { MENU_LINK_DESTINATION } from '@platform/constants/menu-items';
import {
  isLinkMemberType,
  type TMenuItem,
} from '@platform/utils/menu-items/menu-items';
import {
  menuLinkRow,
  type TMenuLinkRow,
} from '@platform/utils/menu-items/menu-link-row';
import { ICONS } from '@shinefold/config';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useMenuLinks } from './menu-links-context';
import { useEntryProblem } from './use-entry-problem';
import { useMenuEntryTitle } from './use-menu-entry-title';

type TMenuEntryCopy = Pick<TListRowMember, 'detail' | 'detailIcon' | 'problem'>;

export const useMenuEntryMember = (
  memberPathOf: (key: string) => TContentPath,
) => {
  const t = useTranslations('navigationEditor');
  const { language } = useContentDocumentForm();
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

  const titleOf = useMenuEntryTitle();
  const problemOf = useEntryProblem();

  return (
    { key, type, linkId, subItems = [] }: TMenuItem,
    member: TMaybeUndefined<TContentValue>,
  ): TListRowMember => {
    const row = menuLinkRow(
      linkId ? links[linkId] : undefined,
      pages,
      language,
    );
    const copy =
      type && !isLinkMemberType(type)
        ? { detail: undefined, problem: undefined }
        : destinationCopy(row);

    return {
      key,
      title: titleOf(type, member, row.label),
      badge: undefined,
      ...copy,
      ...(hasArrayGotItems(subItems) && {
        detail: t('itemsUnder', { count: subItems.length }),
        detailIcon: undefined,
      }),
      problem: copy.problem ?? problemOf(memberPathOf(key), type),
    };
  };
};
