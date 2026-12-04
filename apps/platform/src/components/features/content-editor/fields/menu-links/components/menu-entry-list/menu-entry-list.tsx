'use client';

import {
  ListAdd,
  ListRow,
  ListRowOverlay,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { MENU_ENTRY_LIST_SHAPE } from '@platform/constants/menu-items';
import {
  readMenuItems,
  SUB_ITEMS_FIELD,
  subItemMembersOf,
} from '@platform/utils/menu-items/menu-items';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useMenuEntryMember } from '../../use-menu-entry-member';
import { MenuEntryPanel } from '../menu-entry-panel/menu-entry-panel';

import { menuEntryListVariants } from './menu-entry-list-variants';
import { useMenuEntryList } from './use-menu-entry-list';

type TMenuEntryListProps = {
  path: TContentPath;
  shape: TValueOf<typeof MENU_ENTRY_LIST_SHAPE>;
  copy: { label: string; addLabel: string };
  members: readonly TContentValue[];
  onChange: (members: TContentValue[]) => void;
  revealPath: TMaybeUndefined<TContentPath>;
  isReadOnly: boolean;
};

export const MenuEntryList = ({
  path,
  shape,
  copy: { label, addLabel },
  members,
  onChange,
  revealPath,
  isReadOnly,
}: TMenuEntryListProps) => {
  const t = useTranslations('sortableListField');
  const tNavigation = useTranslations('navigationEditor');
  const isNestable = shape === MENU_ENTRY_LIST_SHAPE.MENU;
  const isSingle = shape === MENU_ENTRY_LIST_SHAPE.SINGLE;
  const toRowMember = useMenuEntryMember((key) =>
    isSingle ? path : [...path, { _key: key }],
  );
  const {
    openKey,
    hasOpened,
    open,
    revealOf,
    move,
    add,
    remove,
    changeSubItems,
  } = useMenuEntryList({ members, onChange, revealPath, isSingle });
  const entries = readMenuItems(members);
  const rows = entries.map(toRowMember);
  const keys = entries.map(({ key }) => key);
  const titleOf = (key: string) =>
    rows.find((row) => row.key === key)?.title ?? '';
  const { root, list } = menuEntryListVariants();

  return (
    <div className={root()}>
      {hasLength(entries) && (
        <SortableRows
          ids={keys}
          titleOf={titleOf}
          onMove={move}
          renderOverlay={(key) => <ListRowOverlay title={titleOf(key)} />}
        >
          <ul role={ARIA_ROLE.LIST} aria-label={label} className={list()}>
            {entries.map(({ key, linkId }, index) => {
              const row = rows[index];
              const reveal = revealOf(key);

              return (
                row && (
                  <ListRow
                    key={key}
                    member={row}
                    position={{ index, total: entries.length }}
                    disclosure={{
                      isOpen: openKey === key,
                      onOpenChange: (isOpen) => open(isOpen ? key : undefined),
                    }}
                    remove={{
                      label: t('remove'),
                      onRemove: () => void remove(key),
                    }}
                    isReadOnly={isReadOnly}
                    isPanelKeptMounted={true}
                  >
                    {hasOpened(key) && (
                      <MenuEntryPanel
                        linkId={linkId}
                        revealPath={reveal?.link}
                        subItems={
                          isNestable && (
                            <MenuEntryList
                              path={[...path, { _key: key }, SUB_ITEMS_FIELD]}
                              shape={MENU_ENTRY_LIST_SHAPE.SUB_ITEMS}
                              copy={{
                                label: tNavigation('underItem', {
                                  title: row.title,
                                }),
                                addLabel: t('addUnder', { title: row.title }),
                              }}
                              members={subItemMembersOf(members, key)}
                              onChange={(subItems) =>
                                changeSubItems(key, subItems)
                              }
                              revealPath={reveal?.subItems}
                              isReadOnly={isReadOnly}
                            />
                          )
                        }
                      />
                    )}
                  </ListRow>
                )
              );
            })}
          </ul>
        </SortableRows>
      )}
      {!isReadOnly && !(isSingle && hasLength(entries)) && (
        <ListAdd
          label={addLabel}
          options={[{ type: label, name: label }]}
          onAdd={() => void add()}
          lockReason={undefined}
          isLink={shape === MENU_ENTRY_LIST_SHAPE.SUB_ITEMS}
        />
      )}
    </div>
  );
};
