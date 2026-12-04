'use client';

import { Text } from '@platform/components/shared/text';
import { MENU_ITEMS_FIELD } from '@platform/utils/menu-items/menu-items';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useMenuField } from '../../use-menu-field';
import { MenuEntryList } from '../menu-entry-list/menu-entry-list';

const PATH = [MENU_ITEMS_FIELD];

export const MenuItemsField = () => {
  const t = useTranslations('navigationEditor');
  const { field, revealPath } = useMenuField(PATH);
  if (!field) return null;
  const { value, setValue, isReadOnly } = field;
  const members = readReferenceMembers(value);

  return (
    <>
      {!hasLength(members) && <Text variant="meta">{t('empty')}</Text>}
      <MenuEntryList
        path={PATH}
        label={t('menu')}
        addLabel={t('addMenuItem')}
        members={members}
        onChange={setValue}
        revealPath={revealPath}
        isNestable={true}
        isReadOnly={isReadOnly}
      />
    </>
  );
};
