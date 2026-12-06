'use client';

import { IMAGE_INSERT_COPY_KEY } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-insert-copy';
import type { TRichTextInsertPreviewProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { AiAssistNotes } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-assist-notes/ai-assist-notes';
import { AiSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggest-button/ai-suggest-button';
import { AiSuggestedBadge } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggested-badge/ai-suggested-badge';
import type { TAiImageAlts } from '@platform/components/features/content-editor/post-ai-assist-provider/use-ai-image-alts';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import {
  AI_IMAGE_ALT_CAPTION_TEST_ID,
  AI_SUGGEST_PLACEMENT,
} from '@platform/constants/ai-assistance';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { SIZE } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { imageAltCaptionVariants } from './image-alt-caption-variants';

const { IMAGE_ALT } = AI_ASSIST_FIELD;

type TImageAltCaptionProps = Pick<
  TRichTextInsertPreviewProps,
  'form' | 'onUpdate'
> & {
  imageKey: string;
  alt: TMaybeUndefined<string>;
  isSuggested: boolean;
  imageAlts: TAiImageAlts;
};

export const ImageAltCaption = ({
  imageKey,
  alt,
  isSuggested,
  imageAlts,
  form,
  onUpdate,
}: TImageAltCaptionProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const tAi = useTranslations('postEditor.aiAssist');
  const usedUpId = useId();
  const [isDecorative, setIsDecorative] = useState(false);
  const isWriting = imageAlts.isWriting(imageKey);
  const isMarked = Boolean(alt) && isSuggested && !isWriting;
  const { root, row } = imageAltCaptionVariants();

  const suggest = () => {
    setIsDecorative(false);
    void imageAlts.suggest(imageKey, (suggested) => {
      if (suggested) {
        onUpdate({ [IMAGE_ALT_FIELD]: suggested, [ALT_SUGGESTED_FIELD]: true });
      } else {
        setIsDecorative(true);
      }
    });
  };

  return (
    <div className={root()}>
      <div data-testid={AI_IMAGE_ALT_CAPTION_TEST_ID} className={row()}>
        <Text variant="meta">
          {alt
            ? t(IMAGE_INSERT_COPY_KEY.ALT_TEXT, { alt })
            : t(IMAGE_INSERT_COPY_KEY.NO_ALT_TEXT_YET)}
        </Text>
        {isMarked && (
          <>
            <AiSuggestedBadge />
            <Button
              size={SIZE.XS}
              hasPendingRoom={false}
              onClick={() => onUpdate({ [ALT_SUGGESTED_FIELD]: undefined })}
            >
              {tAi('keep')}
            </Button>
          </>
        )}
        <Button
          size={SIZE.XS}
          hasPendingRoom={false}
          aria-label={t(
            alt
              ? IMAGE_INSERT_COPY_KEY.EDIT_ALT_TEXT_LABEL
              : IMAGE_INSERT_COPY_KEY.WRITE_ALT_TEXT_LABEL,
          )}
          aria-expanded={form.isOpen}
          aria-controls={form.id}
          onClick={form.toggle}
        >
          {alt ? t('edit') : t(IMAGE_INSERT_COPY_KEY.WRITE_ALT_TEXT)}
        </Button>
        {!alt && (
          <AiSuggestButton
            field={IMAGE_ALT}
            placement={AI_SUGGEST_PLACEMENT.CAPTION}
            isWriting={isWriting}
            hasSuggestion={false}
            usedUpId={usedUpId}
            onSuggest={suggest}
          />
        )}
      </div>
      <AiAssistNotes
        field={IMAGE_ALT}
        isWriting={isWriting}
        hasFailed={!alt && imageAlts.hasFailed(imageKey)}
        canSuggest={!alt}
        usedUpId={usedUpId}
      />
      {isDecorative && !alt && (
        <Text variant="meta">{tAi('decorativeImage')}</Text>
      )}
    </div>
  );
};
