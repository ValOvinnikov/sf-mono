'use client';

import { selectActiveLinkAnnotation } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/use-link-annotation';
import { useLinkPaste } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-paste/use-link-paste';
import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor';
import { useEditor, useEditorSelector } from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { useLinkShortcut } from './use-link-shortcut';

const LINK_SHORTCUT_KEY = 'K';

export const RichTextLinkControl = () => {
  const t = useTranslations('contentEditor.richText.link');
  const editor = useEditor();
  const { openDialog } = useRichTextLinks();
  const activeLink = useEditorSelector(editor, selectActiveLinkAnnotation);
  const isExpanded = useEditorSelector(editor, selectors.isSelectionExpanded);

  const openForSelection = () => openDialog({ editor });

  useLinkShortcut(openForSelection);
  useLinkPaste();

  return (
    <PortableTextEditorToggleButton
      label={t('link')}
      icon={ICONS.LINK}
      shortcutKey={LINK_SHORTCUT_KEY}
      isActive={Boolean(activeLink)}
      onToggle={openForSelection}
      state={{
        disabledReason: isExpanded || activeLink ? undefined : t('selectText'),
      }}
    />
  );
};
