import { Toolbar } from '@base-ui/react/toolbar';
import { PortableTextEditorFormatToggles } from '@platform/components/shared/portable-text-editor/components/toolbar/components/format-toggles/portable-text-editor-format-toggles';
import { PortableTextEditorStyleToggle } from '@platform/components/shared/portable-text-editor/components/toolbar/components/style-toggle/portable-text-editor-style-toggle';
import { portableTextEditorToolbarVariants } from '@platform/components/shared/portable-text-editor/components/toolbar/portable-text-editor-toolbar-variants';
import type { TToolbarToggle } from '@platform/components/shared/portable-text-editor/components/toolbar/use-toolbar-format-toggles';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import type { TMaybeUndefined } from '@shinefold/config';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export type TPortableTextEditorBlockTogglesProps = {
  lists: readonly TToolbarToggle[];
  hasQuote: boolean;
  activeStyle: TMaybeUndefined<string>;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorBlockToggles = ({
  lists,
  hasQuote,
  activeStyle,
  size,
}: TPortableTextEditorBlockTogglesProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { divider } = portableTextEditorToolbarVariants();

  if (!hasLength(lists) && !hasQuote) return null;

  return (
    <>
      <Toolbar.Separator className={divider()} />
      <PortableTextEditorFormatToggles toggles={lists} size={size} />
      {hasQuote && (
        <PortableTextEditorStyleToggle
          style={RICH_TEXT_STYLE.BLOCKQUOTE}
          label={t('quote')}
          isActive={activeStyle === RICH_TEXT_STYLE.BLOCKQUOTE}
          size={size}
        />
      )}
    </>
  );
};
