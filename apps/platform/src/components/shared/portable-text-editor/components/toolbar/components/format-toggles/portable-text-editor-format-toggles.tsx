import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button';
import type { TToolbarToggle } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-format-toggles';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';

export type TPortableTextEditorFormatTogglesProps = {
  toggles: readonly TToolbarToggle[];
  size: TPortableTextEditorSize;
};

export const PortableTextEditorFormatToggles = ({
  toggles,
  size,
}: TPortableTextEditorFormatTogglesProps) =>
  toggles.map(({ key, label, icon, shortcutKey, isActive, onToggle }) => (
    <PortableTextEditorToggleButton
      key={key}
      size={size}
      label={label}
      icon={icon}
      shortcutKey={shortcutKey}
      isActive={isActive}
      onToggle={onToggle}
    />
  ));
