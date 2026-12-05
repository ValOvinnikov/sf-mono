'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import {
  ListAdd,
  ListRow,
  ListRowOverlay,
  type TListAddOption,
} from '@platform/components/features/content-editor/fields/sortable-list-field';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  MENU_ENTRY_ADD_TYPE,
  MENU_ENTRY_LIST_SHAPE,
  type TMenuEntryListShape,
} from '@platform/constants/menu-items';
import { SOCIAL_PLATFORM_FIELD } from '@platform/utils/menu-items/footer-fields';
import {
  SUB_ITEMS_FIELD,
  subItemMembersOf,
} from '@platform/utils/menu-items/menu-items';
import type {
  TContentPath,
  TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { MenuEntryPanel } from '../menu-entry-panel/menu-entry-panel';

import { menuEntryListVariants } from './menu-entry-list-variants';
import { useMenuEntryList } from './use-menu-entry-list';
import { useMenuEntryRows } from './use-menu-entry-rows';

type TMenuEntryListCopy = {
  label: string;
  addLabel: string;
  addOptions?: readonly TListAddOption[];
};

type TMenuEntryListProps = {
  path: TContentPath;
  shape: TMenuEntryListShape;
  copy: TMenuEntryListCopy;
  members: readonly TContentValue[];
  onChange: (members: TContentValue[]) => void;
  revealPath: TMaybeUndefined<TContentPath>;
  isReadOnly: boolean;
};

export const MenuEntryList = ({
  path,
  shape,
  copy: { label, addLabel, addOptions },
  members,
  onChange,
  revealPath,
  isReadOnly,
}: TMenuEntryListProps) => {
  const t = useTranslations('sortableListField');
  const tNavigation = useTranslations('navigationEditor');
  const isNestable = shape === MENU_ENTRY_LIST_SHAPE.MENU;
  const isSingle = shape === MENU_ENTRY_LIST_SHAPE.SINGLE;
  const { entries, rows, titleOf } = useMenuEntryRows(path, isSingle, members);
  const { openKey, hasOpened, open, revealOf, move, add, remove, ...state } =
    useMenuEntryList({ members, onChange, revealPath, isSingle });
  const { root, list } = menuEntryListVariants();

  return (
    <div className={root()}>
      {hasLength(entries) && (
        <SortableRows
          ids={entries.map(({ key }) => key)}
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
                        fields={
                          shape === MENU_ENTRY_LIST_SHAPE.SOCIAL && (
                            <ContentField
                              path={[
                                ...path,
                                { _key: key },
                                SOCIAL_PLATFORM_FIELD,
                              ]}
                            />
                          )
                        }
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
                                state.changeSubItems(key, subItems)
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
          options={
            addOptions ?? [{ type: MENU_ENTRY_ADD_TYPE[shape], name: label }]
          }
          onAdd={(type) => void add(type)}
          lockReason={undefined}
          isLink={shape === MENU_ENTRY_LIST_SHAPE.SUB_ITEMS}
        />
      )}
    </div>
  );
};
