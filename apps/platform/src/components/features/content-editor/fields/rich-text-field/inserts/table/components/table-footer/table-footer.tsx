'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { Checkbox } from '@platform/components/shared/checkbox';
import { Text } from '@platform/components/shared/text';
import { RICH_TEXT_TABLE_MAX_COLUMNS } from '@platform/constants/rich-text-table';
import {
  contentModelCopy,
  toRuleMessageValues,
} from '@platform/utils/content-model-copy/content-model-copy';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { RULE_LEVEL } from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { tableFooterVariants } from './table-footer-variants';

type TTableFooterProps = { table: TTableEditing; path: TContentPath };

export const TableFooter = ({ table, path }: TTableFooterProps) => {
  const t = useTranslations('contentEditor.richText.table');
  const tModel = useTranslations('contentModel');
  const { problems } = useContentDocumentForm();
  const { headerRows, columnCount, canAddColumn } = table;
  const pathKey = toContentPathKey(path);
  const warning = problems.find(
    (problem) =>
      problem.level === RULE_LEVEL.WARNING &&
      toContentPathKey(problem.path) === pathKey,
  );
  const slots = tableFooterVariants();

  return (
    <div className={slots.root()}>
      <div className={slots.row()}>
        <Checkbox
          isChecked={headerRows > 0}
          onCheckedChange={table.setHasHeader}
          label={t('firstRowHeader')}
        />
        {!canAddColumn && (
          <p className={slots.warning()}>
            {t('columnLimit', {
              count: columnCount,
              max: RICH_TEXT_TABLE_MAX_COLUMNS,
            })}
          </p>
        )}
      </div>
      {warning && (
        <p className={slots.warning()}>
          {tModel(
            contentModelCopy.rule(warning.code),
            toRuleMessageValues(warning.params),
          )}
        </p>
      )}
      <Text variant="meta">{t('cellHelp')}</Text>
    </div>
  );
};
