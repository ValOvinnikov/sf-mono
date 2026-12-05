'use client';

import { MENU_ENTRY_LIST_SHAPE } from '@platform/constants/menu-items';
import {
  HEADER_ACTION_FIELD,
  MENU_LINK_FIELD,
  toHeaderActionEntries,
} from '@platform/utils/menu-items/menu-items';
import { useTranslations } from 'next-intl';

import { useMenuField } from '../../use-menu-field';
import { MenuEntryList } from '../menu-entry-list/menu-entry-list';

const PATH = [HEADER_ACTION_FIELD];

export const HeaderActionField = () => {
  const t = useTranslations('navigationEditor');
  const { field, revealPath } = useMenuField(PATH, HEADER_ACTION_FIELD);
  if (!field) return null;
  const { value, setValue, isReadOnly } = field;

  return (
    <MenuEntryList
      path={PATH}
      shape={MENU_ENTRY_LIST_SHAPE.SINGLE}
      copy={{ label: t('headerAction'), addLabel: t('addHeaderAction') }}
      members={toHeaderActionEntries(value)}
      onChange={([member]) => setValue(member?.[MENU_LINK_FIELD])}
      revealPath={revealPath}
      isReadOnly={isReadOnly}
    />
  );
};
