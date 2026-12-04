'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import type { TMaybeNull } from '@shinefold/config/types';
import { useState } from 'react';

import { RichTextLinkCard } from './rich-text-link-card';

export const RichTextLinkCardHost = () => {
  const { card, dialog } = useRichTextLinks();
  const [container, setContainer] = useState<TMaybeNull<HTMLDivElement>>(null);
  const isShown = card && !dialog && card.element.isConnected;

  return (
    <div ref={setContainer}>
      {isShown && container && (
        <RichTextLinkCard target={card} container={container} />
      )}
    </div>
  );
};
