'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { TOOLBAR_FULL_ROW_MIN_WIDTH } from '@platform/constants/portable-text';
import { useElementSize } from '@platform/utils/use-element-size/use-element-size';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import type { SchemaDefinition } from '@portabletext/editor';
import { ICONS, SIZE } from '@shinefold/config';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState, type ReactNode } from 'react';

import { PortableTextEditorFormatToggles } from './components/format-toggles/portable-text-editor-format-toggles';
import { PortableTextEditorHeadingToggle } from './components/heading-toggle/portable-text-editor-heading-toggle';
import { PortableTextEditorLinkControl } from './components/link-control/portable-text-editor-link-control';
import { PortableTextEditorMoreFormattingMenu } from './components/more-formatting-menu/portable-text-editor-more-formatting-menu';
import { PortableTextEditorStyleMenu } from './components/style-menu/portable-text-editor-style-menu';
import { PortableTextEditorToggleButton } from './components/toggle-button/portable-text-editor-toggle-button';
import { getSchemaFormats } from './get-schema-formats';
import { portableTextEditorToolbarVariants } from './portable-text-editor-toolbar-variants';
import { ToolbarLayoutProvider } from './toolbar-layout-context';
import { useToolbarActiveFormats } from './use-toolbar-active-formats';
import { useToolbarCommands } from './use-toolbar-commands';
import { useToolbarFormatToggles } from './use-toolbar-format-toggles';

export type TPortableTextEditorToolbarProps = {
  schema: SchemaDefinition;
  size?: TPortableTextEditorSize;
  linkControl?: ReactNode;
  endControls?: ReactNode;
};

/** Offers only what `schema` allows, so no control can author a mark the value's renderer would drop. */
export const PortableTextEditorToolbar = ({
  schema,
  size = SIZE.MD,
  linkControl,
  endControls,
}: TPortableTextEditorToolbarProps) => {
  const t = useTranslations('portableTextEditorToolbar');
  const { focusEditor, setStyle, addLink, removeLink } = useToolbarCommands();
  const linkControlId = useId();
  const [isLinkControlOpen, setIsLinkControlOpen] = useState(false);
  const isMdUp = useMediaQuery(MEDIA_QUERY.MD_UP);
  const rootRef = useRef<HTMLDivElement>(null);
  const rootWidth = useElementSize(rootRef)?.width;
  const { isHeadingActive, activeStyle, isLinkActive, activeLinkHref } =
    useToolbarActiveFormats();
  const { decorators, styles, lists, hasStyleMenu, hasHeading, hasLink } =
    getSchemaFormats(schema);
  const isCompact =
    hasStyleMenu &&
    (!isMdUp ||
      (!isUndefined(rootWidth) && rootWidth < TOOLBAR_FULL_ROW_MIN_WIDTH));
  const { rowMarks, rowLists, moreItems } = useToolbarFormatToggles({
    decorators,
    lists,
    isCompact,
  });
  const { root, bar, divider } = portableTextEditorToolbarVariants({
    size,
    isLongForm: hasStyleMenu,
  });

  const closeLinkControl = () => {
    setIsLinkControlOpen(false);
    focusEditor();
  };

  return (
    <Tooltip.Provider>
      <ToolbarLayoutProvider value={{ isCompact }}>
        <div ref={rootRef} className={root()}>
          <Toolbar.Root aria-label={t('formatting')} className={bar()}>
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
            {hasLength(moreItems) && (
              <PortableTextEditorMoreFormattingMenu
                items={moreItems}
                size={size}
              />
            )}
            {hasHeading && (
              <>
                <Toolbar.Separator className={divider()} />
                <PortableTextEditorHeadingToggle
                  isActive={isHeadingActive}
                  size={size}
                />
              </>
            )}
            {hasLength(rowLists) && <Toolbar.Separator className={divider()} />}
            <PortableTextEditorFormatToggles toggles={rowLists} size={size} />
            {hasLink && (
              <>
                <Toolbar.Separator className={divider()} />
                <PortableTextEditorToggleButton
                  size={size}
                  label={t('link')}
                  icon={ICONS.LINK}
                  isActive={isLinkActive}
                  state={{
                    disclosure: {
                      isExpanded: isLinkControlOpen,
                      controls: linkControlId,
                    },
                  }}
                  onToggle={() => setIsLinkControlOpen((open) => !open)}
                />
              </>
            )}
            {linkControl}
            {endControls}
          </Toolbar.Root>
          {isLinkControlOpen && (
            <PortableTextEditorLinkControl
              id={linkControlId}
              initialHref={activeLinkHref}
              hasExistingLink={isLinkActive}
              onApply={(href) => {
                if (isLinkActive) {
                  removeLink();
                }
                addLink(href);
                closeLinkControl();
              }}
              onRemove={() => {
                removeLink();
                closeLinkControl();
              }}
              onCancel={closeLinkControl}
            />
          )}
        </div>
      </ToolbarLayoutProvider>
    </Tooltip.Provider>
  );
};
