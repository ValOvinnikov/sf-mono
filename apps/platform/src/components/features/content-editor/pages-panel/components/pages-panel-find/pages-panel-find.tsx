import { FormField } from '@platform/components/shared/form-field';
import { Icon } from '@platform/components/shared/icon';
import { TextInput } from '@platform/components/shared/text-input';
import { ICON_SIZE } from '@platform/constants/icon';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { pagesPanelFindVariants } from './pages-panel-find-variants';

export type TPagesPanelFindProps = {
  topTitle: string;
  query: string;
  onQueryChange: (query: string) => void;
};

export const PagesPanelFind = ({
  topTitle,
  query,
  onQueryChange,
}: TPagesPanelFindProps) => {
  const t = useTranslations('pagesPanel');
  const { control, icon, input } = pagesPanelFindVariants();

  return (
    <FormField
      label={t('findLabel', { title: topTitle })}
      control={{ isLabelHidden: true }}
    >
      <div className={control()}>
        <Icon name={ICONS.SEARCH} size={ICON_SIZE.SM} className={icon()} />
        <TextInput
          type={TEXT_INPUT_TYPE.SEARCH}
          value={query}
          placeholder={t('findPlaceholder')}
          onChange={onQueryChange}
          className={input()}
        />
      </div>
    </FormField>
  );
};
