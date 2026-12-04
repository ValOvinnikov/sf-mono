'use client';

import { PortableTextEditorToggleButton } from '@platform/components/shared/portable-text-editor/components/toolbar/components/toggle-button/portable-text-editor-toggle-button';
import type { TPortableTextEditorSize } from '@platform/components/shared/portable-text-editor/portable-text-editor-variants';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type TWebLinkToggle = {
  id: string;
  isOpen: boolean;
  isActive: boolean;
  toggle: () => void;
};

export type TPortableTextEditorLinkToggleProps = {
  hasWebLink: boolean;
  webLink: TWebLinkToggle;
  linkControl?: ReactNode;
  size: TPortableTextEditorSize;
};

export const PortableTextEditorLinkToggle = ({
  hasWebLink,
  webLink: { id, isOpen, isActive, toggle },
  linkControl,
  size,
}: TPortableTextEditorLinkToggleProps) => {
  const t = useTranslations('portableTextEditorToolbar');

  return (
    <>
      {hasWebLink && (
        <PortableTextEditorToggleButton
          size={size}
          label={t('link')}
          icon={ICONS.LINK}
          isActive={isActive}
          state={{ disclosure: { isExpanded: isOpen, controls: id } }}
          onToggle={toggle}
        />
      )}
      {linkControl}
    </>
  );
};
