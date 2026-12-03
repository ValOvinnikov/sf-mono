import { Toggle } from '@base-ui/react/toggle';
import { Toolbar } from '@base-ui/react/toolbar';
import type { TRegisteredIconName } from '@platform/components/shared/icon';
import { PortableTextEditorToolbarGlyph } from '@platform/components/shared/portable-text-editor/components/toolbar/components/glyph/portable-text-editor-toolbar-glyph';
import { useShortcutHint } from '@platform/components/shared/portable-text-editor/components/toolbar/use-shortcut-hint';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import { SIZE } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { portableTextEditorToggleButtonVariants } from './portable-text-editor-toggle-button-variants';

type TToggleDisclosure = {
  isExpanded: boolean;
  controls: string;
};

export type TPortableTextEditorToggleButtonProps = {
  label: string;
  isActive: boolean;
  onToggle: () => void;
  icon?: TRegisteredIconName;
  shortcutKey?: string;
  disclosure?: TToggleDisclosure;
  size?: TPortableTextEditorSize;
};

export const PortableTextEditorToggleButton = ({
  label,
  isActive,
  onToggle,
  icon,
  shortcutKey,
  disclosure,
  size = SIZE.MD,
}: TPortableTextEditorToggleButtonProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const hint = useShortcutHint(shortcutKey);
  const { button } = portableTextEditorToggleButtonVariants({
    isActive,
    isIconOnly: !isUndefined(icon),
    size,
  });
  const toggle = <Toggle pressed={isActive} onPressedChange={onToggle} />;
  const disclosureProps = {
    'aria-expanded': disclosure?.isExpanded,
    'aria-controls': disclosure?.controls,
  };

  if (isUndefined(icon)) {
    return (
      <Toolbar.Button render={toggle} {...disclosureProps} className={button()}>
        {label}
      </Toolbar.Button>
    );
  }

  return (
    <Tooltip
      label={
        hint ? t('withShortcut', { label, shortcut: hint.shortcut }) : label
      }
      side="top"
      align="center"
      trigger={
        <Toolbar.Button
          render={toggle}
          aria-label={label}
          aria-keyshortcuts={hint?.ariaKeyShortcuts}
          {...disclosureProps}
          className={button()}
        >
          <PortableTextEditorToolbarGlyph icon={icon} size={size} />
        </Toolbar.Button>
      }
    />
  );
};
