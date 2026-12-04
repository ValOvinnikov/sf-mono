import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button';
import { useToolbarCommands } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-commands';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';

export type TPortableTextEditorStyleToggleProps = {
  style: string;
  label: string;
  isActive: boolean;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorStyleToggle = ({
  style,
  label,
  isActive,
  size,
}: TPortableTextEditorStyleToggleProps) => {
  const { toggleStyle } = useToolbarCommands();

  return (
    <PortableTextEditorToggleButton
      size={size}
      label={label}
      isActive={isActive}
      onToggle={() => toggleStyle(isActive ? RICH_TEXT_STYLE.NORMAL : style)}
    />
  );
};
