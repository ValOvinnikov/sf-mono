'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { useRichTextInsertName } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/use-rich-text-insert-name';
import { Icon } from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';

import {
  TABLE_TOOLBAR_GROUPS,
  tableToolbarActions,
} from './table-toolbar-action-list';
import { tableToolbarVariants } from './table-toolbar-variants';

type TTableToolbarProps = { table: TTableEditing };

export const TableToolbar = ({ table }: TTableToolbarProps) => {
  const t = useTranslations('contentEditor.richText.table');
  const nameOf = useRichTextInsertName();
  const actions = tableToolbarActions(table, t);
  const { bar, divider, button } = tableToolbarVariants();

  return (
    <Toolbar.Root
      aria-label={nameOf(PORTABLE_TEXT_BLOCK_TYPE.TABLE)}
      className={bar()}
    >
      {TABLE_TOOLBAR_GROUPS.map((group, index) => (
        <Fragment key={group.join()}>
          {index > 0 && <Toolbar.Separator className={divider()} />}
          {group.map((id) => {
            const { label, onSelect, disabledReason, isDisabled, isDeleting } =
              actions[id];

            return (
              <Toolbar.Button
                key={id}
                disabled={isDisabled}
                aria-description={disabledReason}
                onClick={onSelect}
                className={button({ isDeleting })}
              >
                {!isDeleting && <Icon name={ICONS.PLUS} size={ICON_SIZE.XS} />}
                {label}
              </Toolbar.Button>
            );
          })}
        </Fragment>
      ))}
    </Toolbar.Root>
  );
};
