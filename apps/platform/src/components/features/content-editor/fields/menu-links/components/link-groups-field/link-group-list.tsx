'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import {
  ListAdd,
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { MENU_ENTRY_LIST_SHAPE } from '@platform/constants/menu-items';
import {
  LINK_GROUP_HEADING_FIELD,
  LINK_GROUP_LINKS_FIELD,
  LINK_GROUP_TYPE,
} from '@platform/utils/menu-items/footer-fields';
import { toKeyedValue } from '@platform/utils/menu-items/menu-items';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { MenuEntryList } from '../menu-entry-list/menu-entry-list';
import { menuEntryListVariants } from '../menu-entry-list/menu-entry-list-variants';
import { useMenuEntryList } from '../menu-entry-list/use-menu-entry-list';
import { menuEntryPanelVariants } from '../menu-entry-panel/menu-entry-panel-variants';

import { useLinkGroupMember } from './use-link-group-member';

type TLinkGroupListProps = {
  path: TContentPath;
  members: readonly TContentValue[];
  onChange: (members: TContentValue[]) => void;
  revealPath: TMaybeUndefined<TContentPath>;
  isReadOnly: boolean;
};

export const LinkGroupList = ({
  path,
  members,
  onChange,
  revealPath,
  isReadOnly,
}: TLinkGroupListProps) => {
  const t = useTranslations('footerEditor');
  const tList = useTranslations('sortableListField');
  const toRowMember = useLinkGroupMember(path);
  const { openKey, hasOpened, open, revealedPathOf, move, remove } =
    useMenuEntryList({ members, onChange, revealPath, isSingle: false });
  const groups = members.flatMap(({ _key: key, ...group }) =>
    isString(key) ? [{ key, group, row: toRowMember(key, group) }] : [],
  );
  const titleOf = (key: string) =>
    groups.find((entry) => entry.key === key)?.row.title ?? '';
  const changeLinks = (key: string, links: TContentValue[]) =>
    onChange(
      members.map((member) =>
        member._key === key
          ? { ...member, [LINK_GROUP_LINKS_FIELD]: links }
          : member,
      ),
    );
  const addGroup = () => {
    const group = toKeyedValue(LINK_GROUP_TYPE);
    onChange([...members, group]);
    open(String(group._key));
  };
  const { root, list } = menuEntryListVariants();
  const panel = menuEntryPanelVariants();

  return (
    <div className={root()}>
      {hasLength(groups) && (
        <SortableRows
          ids={groups.map(({ key }) => key)}
          titleOf={titleOf}
          onMove={move}
          renderOverlay={(key) => <ListRowOverlay title={titleOf(key)} />}
        >
          <ul
            role={ARIA_ROLE.LIST}
            aria-label={t('linkGroups')}
            className={list()}
          >
            {groups.map(({ key, group, row }, index) => {
              const groupPath = [...path, { _key: key }];
              const [revealedField, ...linksReveal] = revealedPathOf(key) ?? [];

              return (
                <ListRow
                  key={key}
                  member={row}
                  position={{ index, total: groups.length }}
                  disclosure={{
                    isOpen: openKey === key,
                    onOpenChange: (isOpen) => open(isOpen ? key : undefined),
                  }}
                  remove={{
                    label: tList('remove'),
                    onRemove: () => void remove(key),
                  }}
                  isReadOnly={isReadOnly}
                  isPanelKeptMounted={true}
                >
                  {hasOpened(key) && (
                    <div className={panel.root()}>
                      <ContentField
                        path={[...groupPath, LINK_GROUP_HEADING_FIELD]}
                      />
                      <MenuEntryList
                        path={[...groupPath, LINK_GROUP_LINKS_FIELD]}
                        shape={MENU_ENTRY_LIST_SHAPE.SUB_ITEMS}
                        copy={{
                          label: t('linksIn', { heading: row.title }),
                          addLabel: t('addLinkTo', { heading: row.title }),
                        }}
                        members={readReferenceMembers(
                          group[LINK_GROUP_LINKS_FIELD],
                        )}
                        onChange={(links) => changeLinks(key, links)}
                        revealPath={
                          revealedField === LINK_GROUP_LINKS_FIELD
                            ? linksReveal
                            : undefined
                        }
                        isReadOnly={isReadOnly}
                      />
                    </div>
                  )}
                </ListRow>
              );
            })}
          </ul>
        </SortableRows>
      )}
      {!isReadOnly && (
        <ListAdd
          label={t('addLinkGroup')}
          options={[{ type: LINK_GROUP_TYPE, name: t('linkGroups') }]}
          onAdd={addGroup}
          lockReason={undefined}
          isLink={false}
        />
      )}
    </div>
  );
};
