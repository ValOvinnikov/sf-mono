'use client';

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
      label={t('headerAction')}
      addLabel={t('addHeaderAction')}
      members={toHeaderActionEntries(value)}
      onChange={([member]) => setValue(member?.[MENU_LINK_FIELD])}
      revealPath={revealPath}
      isNestable={false}
      isSingle={true}
      isReadOnly={isReadOnly}
    />
  );
};
