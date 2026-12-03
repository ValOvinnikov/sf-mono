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

type TToggleState = {
  disclosure?: TToggleDisclosure;
  disabledReason?: string;
};

export type TPortableTextEditorToggleButtonProps = {
  label: string;
  isActive: boolean;
  onToggle: () => void;
  icon?: TRegisteredIconName;
  shortcutKey?: string;
  state?: TToggleState;
  size?: TPortableTextEditorSize;
};

export const PortableTextEditorToggleButton = ({
  label,
  isActive,
  onToggle,
  icon,
  shortcutKey,
  state: { disclosure, disabledReason } = {},
  size = SIZE.MD,
}: TPortableTextEditorToggleButtonProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const hint = useShortcutHint(shortcutKey);
  const { button } = portableTextEditorToggleButtonVariants({
    isActive,
    isIconOnly: !isUndefined(icon),
    size,
  });
  const isDisabled = !isUndefined(disabledReason);
  const toggle = (
    <Toggle
      pressed={isActive}
      onPressedChange={onToggle}
      disabled={isDisabled}
    />
  );
  const stateProps = {
    'aria-expanded': disclosure?.isExpanded,
    'aria-controls': disclosure?.controls,
    'aria-description': disabledReason,
  };

  if (isUndefined(icon)) {
    return (
      <Toolbar.Button
        render={toggle}
        disabled={isDisabled}
        {...stateProps}
        className={button()}
      >
        {label}
      </Toolbar.Button>
    );
  }

  return (
    <Tooltip
      label={
        disabledReason ??
        (hint ? t('withShortcut', { label, shortcut: hint.shortcut }) : label)
      }
      side="top"
      align="center"
      trigger={
        <Toolbar.Button
          render={toggle}
          disabled={isDisabled}
          aria-label={label}
          aria-keyshortcuts={hint?.ariaKeyShortcuts}
          {...stateProps}
          className={button()}
        >
          <PortableTextEditorToolbarGlyph icon={icon} size={size} />
        </Toolbar.Button>
      }
    />
  );
};
