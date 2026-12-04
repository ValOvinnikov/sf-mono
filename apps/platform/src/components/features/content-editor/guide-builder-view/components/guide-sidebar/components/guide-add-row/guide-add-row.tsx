'use client';

import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { Icon } from '@platform/components/shared/icon';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { GUIDE_ROW_KIND, type TGuideRowKind } from '@platform/constants/guide';
import { ICON_SIZE } from '@platform/constants/icon';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { guideAddRowVariants } from './guide-add-row-variants';
import { useGuideAddRow } from './use-guide-add-row';

export type TGuideAddRowProps = {
  parent: TPageTreeRow;
  kind: TGuideRowKind;
};

export const GuideAddRow = ({ parent, kind }: TGuideAddRowProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(parent);
  const {
    isOpen,
    value,
    error,
    inputRef,
    openerRef,
    open,
    onChange,
    onKeyDown,
    onPaste,
  } = useGuideAddRow(parent.id);
  const isChapter = kind === GUIDE_ROW_KIND.CHAPTER;
  const { root } = guideAddRowVariants();

  return (
    <li className={root()}>
      {isOpen ? (
        <FormField
          label={isChapter ? t('newChapter') : t('newPageIn', { title })}
          hint={t('addHint')}
          error={error}
        >
          <TextInput
            ref={inputRef}
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
          />
        </FormField>
      ) : (
        <Button
          ref={openerRef}
          size={SIZE.XS}
          variant={BUTTON_VARIANT.GHOST}
          onClick={open}
        >
          <Icon name={ICONS.PLUS} size={ICON_SIZE.SM} />
          {isChapter ? t('addChapter') : t('addPageTo', { title })}
        </Button>
      )}
    </li>
  );
};
