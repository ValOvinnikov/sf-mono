'use client';

import { MENU_ENTRY_LIST_SHAPE } from '@platform/constants/menu-items';
import { FOOTER_SOCIAL_FIELD } from '@platform/utils/menu-items/footer-fields';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { useTranslations } from 'next-intl';

import { useMenuField } from '../../use-menu-field';
import { MenuEntryList } from '../menu-entry-list/menu-entry-list';

const PATH = [FOOTER_SOCIAL_FIELD];

export const SocialProfilesField = () => {
  const t = useTranslations('footerEditor');
  const { field, revealPath } = useMenuField(PATH);
  if (!field) return null;
  const { value, setValue, isReadOnly } = field;

  return (
    <MenuEntryList
      path={PATH}
      shape={MENU_ENTRY_LIST_SHAPE.SOCIAL}
      copy={{ label: t('socialProfiles'), addLabel: t('addSocialProfile') }}
      members={readReferenceMembers(value)}
      onChange={setValue}
      revealPath={revealPath}
      isReadOnly={isReadOnly}
    />
  );
};
