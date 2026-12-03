import { PortableTextEditorMoreFormattingMenu } from '@platform/components/shared/portable-text-editor/components/toolbar/components/more-formatting-menu/portable-text-editor-more-formatting-menu';
import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button';
import type { TToolbarDecorator } from '@platform/components/shared/portable-text-editor/components/toolbar/toolbar-decorators';
import { useToolbarCommands } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-commands';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { partition } from 'remeda';

import { useActiveDecorators } from './use-active-decorators';

export type TPortableTextEditorDecoratorTogglesProps = {
  decorators: readonly TToolbarDecorator[];
  size: TPortableTextEditorSize;
};

export const PortableTextEditorDecoratorToggles = ({
  decorators,
  size,
}: TPortableTextEditorDecoratorTogglesProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { toggleDecorator } = useToolbarCommands();
  const activeDecorators = useActiveDecorators(
    decorators.map(({ decorator }) => decorator),
  );
  const [moreDecorators, toggleDecorators] = partition(
    decorators,
    ({ isInMoreMenu }) => isInMoreMenu,
  );

  return (
    <>
      {toggleDecorators.map((toolbarDecorator) => (
        <PortableTextEditorToggleButton
          key={toolbarDecorator.decorator}
          size={size}
          label={t(toolbarDecorator.labelKey)}
          icon={toolbarDecorator.icon}
          shortcutKey={
            'shortcutKey' in toolbarDecorator
              ? toolbarDecorator.shortcutKey
              : undefined
          }
          isActive={activeDecorators.includes(toolbarDecorator.decorator)}
          onToggle={() => toggleDecorator(toolbarDecorator.decorator)}
        />
      ))}
      {hasLength(moreDecorators) && (
        <PortableTextEditorMoreFormattingMenu
          decorators={moreDecorators}
          activeDecorators={activeDecorators}
          onToggle={toggleDecorator}
          size={size}
        />
      )}
    </>
  );
};
