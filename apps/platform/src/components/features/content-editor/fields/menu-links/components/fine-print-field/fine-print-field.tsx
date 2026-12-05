'use client';

import { MENU_ENTRY_LIST_SHAPE } from '@platform/constants/menu-items';
import { readOnceMemberTypes } from '@platform/utils/list-members/list-members';
import {
  COOKIE_SETTINGS_ITEM_TYPE,
  FOOTER_FINE_PRINT_FIELD,
} from '@platform/utils/menu-items/footer-fields';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { useMenuField } from '../../use-menu-field';
import { MenuEntryList } from '../menu-entry-list/menu-entry-list';

const PATH = [FOOTER_FINE_PRINT_FIELD];

export const FinePrintField = () => {
  const t = useTranslations('footerEditor');
  const { field, revealPath } = useMenuField(PATH);
  if (!field) return null;
  const { value, setValue, isReadOnly, at } = field;
  const members = readReferenceMembers(value);
  const onceTypes = readOnceMemberTypes(at.field);
  const addOptions = [
    { type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF, name: t('addLink') },
    { type: COOKIE_SETTINGS_ITEM_TYPE, name: t('addCookieSettings') },
  ].filter(
    ({ type }) =>
      !onceTypes.includes(type) ||
      !members.some((member) => member._type === type),
  );

  return (
    <MenuEntryList
      path={PATH}
      shape={MENU_ENTRY_LIST_SHAPE.FINE_PRINT}
      copy={{ label: t('smallPrint'), addLabel: t('addLink'), addOptions }}
      members={members}
      onChange={setValue}
      revealPath={revealPath}
      isReadOnly={isReadOnly}
    />
  );
};
