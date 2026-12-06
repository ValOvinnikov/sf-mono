'use client';

import type { TImageAltAssist } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-alt-assist-context';
import type { TRichTextInsertPreviewProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

type TImageAltSuggestScope = Pick<TRichTextInsertPreviewProps, 'onUpdate'> & {
  imageKey: string;
  assetId: TMaybeUndefined<string>;
  alt: TMaybeUndefined<string>;
  imageAlts: TImageAltAssist;
};

type TImageBlockState = Pick<TImageAltSuggestScope, 'alt' | 'assetId'>;

export const useImageAltSuggest = ({
  imageKey,
  assetId,
  alt,
  imageAlts,
  onUpdate,
}: TImageAltSuggestScope) => {
  const t = useTranslations('postEditor.aiAssist');
  const rootRef = useRef<HTMLDivElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const block = useRef<TMaybeUndefined<TImageBlockState>>({ alt, assetId });
  const isKeepFocusDue = useRef(false);
  const [isDecorative, setIsDecorative] = useState(false);
  const [outcome, setOutcome] = useState('');

  useEffect(() => {
    block.current = { alt, assetId };
  });
  useEffect(
    () => () => {
      block.current = undefined;
    },
    [],
  );
  useEffect(() => {
    if (!isKeepFocusDue.current || !keepRef.current) return;
    isKeepFocusDue.current = false;
    keepRef.current.focus();
  });

  const land =
    (askedAssetId: TMaybeUndefined<string>) =>
    (suggested: TMaybeNull<string>) => {
      const now = block.current;
      if (!now || now.alt || now.assetId !== askedAssetId) return;
      if (!suggested) {
        setIsDecorative(true);
        setOutcome(t('decorativeImage'));
        return;
      }
      isKeepFocusDue.current = Boolean(
        rootRef.current?.contains(document.activeElement),
      );
      onUpdate({ [IMAGE_ALT_FIELD]: suggested, [ALT_SUGGESTED_FIELD]: true });
      setOutcome(t('imageAltSuggested', { alt: suggested }));
    };

  return {
    rootRef,
    keepRef,
    isDecorative,
    outcome,
    suggest: () => {
      setIsDecorative(false);
      setOutcome('');
      void imageAlts.suggest(imageKey, land(assetId));
    },
  };
};
