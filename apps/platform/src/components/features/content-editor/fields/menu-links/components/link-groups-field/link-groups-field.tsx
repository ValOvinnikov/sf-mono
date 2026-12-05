'use client';

import { FOOTER_GROUPS_FIELD } from '@platform/utils/menu-items/footer-fields';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';

import { useMenuField } from '../../use-menu-field';

import { LinkGroupList } from './link-group-list';

const PATH = [FOOTER_GROUPS_FIELD];

export const LinkGroupsField = () => {
  const { field, revealPath } = useMenuField(PATH);
  if (!field) return null;
  const { value, setValue, isReadOnly } = field;

  return (
    <LinkGroupList
      path={PATH}
      members={readReferenceMembers(value)}
      onChange={setValue}
      revealPath={revealPath}
      isReadOnly={isReadOnly}
    />
  );
};
