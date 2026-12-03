import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button';
import { useToolbarCommands } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-commands';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export type TPortableTextEditorHeadingToggleProps = {
  isActive: boolean;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorHeadingToggle = ({
  isActive,
  size,
}: TPortableTextEditorHeadingToggleProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { toggleStyle } = useToolbarCommands();

  return (
    <PortableTextEditorToggleButton
      size={size}
      label={t('heading')}
      isActive={isActive}
      onToggle={() =>
        toggleStyle(isActive ? RICH_TEXT_STYLE.NORMAL : RICH_TEXT_STYLE.H2)
      }
    />
  );
};
