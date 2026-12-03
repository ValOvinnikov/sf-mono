'use client';

import { Toolbar } from '@base-ui/react/toolbar';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { Tooltip } from '@platform/components/shared/tooltip';
import type { SchemaDefinition } from '@portabletext/editor';
import { ICONS, SIZE } from '@shinefold/config';
import { RICH_TEXT_LIST, RICH_TEXT_STYLE } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId, useState, type ReactNode } from 'react';

import { PortableTextEditorDecoratorToggles } from './components/decorator-toggles/portable-text-editor-decorator-toggles';
import { PortableTextEditorLinkControl } from './components/link-control/portable-text-editor-link-control';
import { PortableTextEditorToggleButton } from './components/toggle-button/portable-text-editor-toggle-button';
import { getSchemaFormats } from './get-schema-formats';
import { portableTextEditorToolbarVariants } from './portable-text-editor-toolbar-variants';
import { useToolbarActiveFormats } from './use-toolbar-active-formats';
import { useToolbarCommands } from './use-toolbar-commands';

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
  const { focusEditor, toggleStyle, toggleListItem, addLink, removeLink } =
    useToolbarCommands();
  const linkControlId = useId();
  const [isLinkControlOpen, setIsLinkControlOpen] = useState(false);

  const {
    isHeadingActive,
    isBulletListActive,
    isNumberedListActive,
    isLinkActive,
    activeLinkHref,
  } = useToolbarActiveFormats();

  const { root, bar, divider } = portableTextEditorToolbarVariants({ size });
  const { decorators, hasHeading, hasBulletList, hasNumberedList, hasLink } =
    getSchemaFormats(schema);
  const hasLists = hasBulletList || hasNumberedList;

  const closeLinkControl = () => {
    setIsLinkControlOpen(false);
    focusEditor();
  };

  return (
    <Tooltip.Provider>
      <div className={root()}>
        <Toolbar.Root aria-label={t('formatting')} className={bar()}>
          {hasLength(decorators) && (
            <PortableTextEditorDecoratorToggles
              decorators={decorators}
              size={size}
            />
          )}
          {hasHeading && (
            <>
              <Toolbar.Separator className={divider()} />
              <PortableTextEditorToggleButton
                size={size}
                label={t('heading')}
                isActive={isHeadingActive}
                onToggle={() =>
                  toggleStyle(
                    isHeadingActive
                      ? RICH_TEXT_STYLE.NORMAL
                      : RICH_TEXT_STYLE.H2,
                  )
                }
              />
            </>
          )}
          {hasLists && <Toolbar.Separator className={divider()} />}
          {hasBulletList && (
            <PortableTextEditorToggleButton
              size={size}
              label={t('bulletList')}
              isActive={isBulletListActive}
              onToggle={() => toggleListItem(RICH_TEXT_LIST.BULLET)}
            />
          )}
          {hasNumberedList && (
            <PortableTextEditorToggleButton
              size={size}
              label={t('numberedList')}
              isActive={isNumberedListActive}
              onToggle={() => toggleListItem(RICH_TEXT_LIST.NUMBER)}
            />
          )}
          {hasLink && (
            <>
              <Toolbar.Separator className={divider()} />
              <PortableTextEditorToggleButton
                size={size}
                label={t('link')}
                icon={ICONS.LINK}
                isActive={isLinkActive}
                disclosure={{
                  isExpanded: isLinkControlOpen,
                  controls: linkControlId,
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
    </Tooltip.Provider>
  );
};
