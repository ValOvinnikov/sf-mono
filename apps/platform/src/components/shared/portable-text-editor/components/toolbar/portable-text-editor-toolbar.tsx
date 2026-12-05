'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import type { SchemaDefinition } from '@portabletext/editor';
import { SIZE } from '@shinefold/config';
import { RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { PortableTextEditorBlockToggles } from './components/block-toggles/portable-text-editor-block-toggles';
import { PortableTextEditorFormatToggles } from './components/format-toggles/portable-text-editor-format-toggles';
import { PortableTextEditorLinkControl } from './components/link-control/portable-text-editor-link-control';
import { PortableTextEditorLinkToggle } from './components/link-toggle/portable-text-editor-link-toggle';
import { PortableTextEditorMoreFormattingMenu } from './components/more-formatting-menu/portable-text-editor-more-formatting-menu';
import { PortableTextEditorStyleMenu } from './components/style-menu/portable-text-editor-style-menu';
import { PortableTextEditorStyleToggle } from './components/style-toggle/portable-text-editor-style-toggle';
import { getSchemaFormats } from './get-schema-formats';
import { portableTextEditorToolbarVariants } from './portable-text-editor-toolbar-variants';
import { ToolbarLayoutProvider } from './toolbar-layout-context';
import { useToolbarActiveFormats } from './use-toolbar-active-formats';
import { useToolbarCommands } from './use-toolbar-commands';
import { useToolbarCompact } from './use-toolbar-compact';
import { useToolbarFormatToggles } from './use-toolbar-format-toggles';
import { useToolbarKeyDown } from './use-toolbar-key-down';
import { useWebLinkControl } from './use-web-link-control';

export type TPortableTextEditorToolbarProps = {
  schema: SchemaDefinition;
  size?: TPortableTextEditorSize;
  hasSplitRing?: boolean;
  linkControl?: ReactNode;
  endControls?: ReactNode;
};

/** Offers only what `schema` allows, so no control can author a mark the value's renderer would drop. */
export const PortableTextEditorToolbar = ({
  schema,
  size = SIZE.MD,
  hasSplitRing,
  linkControl,
  endControls,
}: TPortableTextEditorToolbarProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { setStyle } = useToolbarCommands();
  const { isHeadingActive, activeStyle, isLinkActive, activeLinkHref } =
    useToolbarActiveFormats();
  const webLink = useWebLinkControl(isLinkActive);
  const onKeyDown = useToolbarKeyDown();
  const {
    decorators,
    styles,
    lists,
    hasStyleMenu,
    hasHeading,
    hasQuote,
    hasLink,
  } = getSchemaFormats(schema);
  const { rootRef, isCompact } = useToolbarCompact(hasStyleMenu);
  const { rowMarks, rowLists, moreItems } = useToolbarFormatToggles({
    decorators,
    lists,
    isLongForm: hasStyleMenu,
    isCompact,
  });
  const { root, bar, divider } = portableTextEditorToolbarVariants({
    size,
    isLongForm: hasStyleMenu,
    hasSplitRing,
  });

  const links = (
    <PortableTextEditorLinkToggle
      hasWebLink={hasLink}
      webLink={{ ...webLink, isActive: isLinkActive }}
      linkControl={linkControl}
      size={size}
    />
  );

  return (
    <Tooltip.Provider>
      <ToolbarLayoutProvider value={{ isCompact }}>
        <div ref={rootRef} className={root()}>
          <Toolbar.Root
            aria-label={t('formatting')}
            className={bar()}
            onKeyDownCapture={onKeyDown}
          >
            {hasStyleMenu && (
              <>
                <PortableTextEditorStyleMenu
                  styles={styles}
                  activeStyle={activeStyle}
                  onStyleChange={setStyle}
                  size={size}
                />
                <Toolbar.Separator className={divider()} />
              </>
            )}
            <PortableTextEditorFormatToggles toggles={rowMarks} size={size} />
            {hasStyleMenu && links}
            {hasLength(moreItems) && (
              <PortableTextEditorMoreFormattingMenu
                items={moreItems}
                size={size}
              />
            )}
            {hasHeading && (
              <>
                <Toolbar.Separator className={divider()} />
                <PortableTextEditorStyleToggle
                  style={RICH_TEXT_STYLE.H2}
                  label={t('headingToggle')}
                  isActive={isHeadingActive}
                  size={size}
                />
              </>
            )}
            <PortableTextEditorBlockToggles
              lists={rowLists}
              hasQuote={hasQuote}
              activeStyle={activeStyle}
              size={size}
            />
            {!hasStyleMenu && (
              <>
                {hasLink && <Toolbar.Separator className={divider()} />}
                {links}
              </>
            )}
            {endControls}
          </Toolbar.Root>
          {webLink.isOpen && (
            <PortableTextEditorLinkControl
              id={webLink.id}
              initialHref={activeLinkHref}
              hasExistingLink={isLinkActive}
              onApply={webLink.apply}
              onRemove={webLink.remove}
              onCancel={webLink.close}
            />
          )}
        </div>
      </ToolbarLayoutProvider>
    </Tooltip.Provider>
  );
};
