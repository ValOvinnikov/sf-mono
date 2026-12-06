'use client';

import type { TImageAltAssist } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-alt-assist-context';
import { IMAGE_INSERT_COPY_KEY } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-insert-copy';
import type { TRichTextInsertPreviewProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { AiAssistNotes } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-assist-notes/ai-assist-notes';
import { AiSuggestButton } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggest-button/ai-suggest-button';
import { AiSuggestedBadge } from '@platform/components/features/content-editor/post-ai-assist-provider/components/ai-suggested-badge/ai-suggested-badge';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import {
  AI_IMAGE_ALT_CAPTION_TEST_ID,
  AI_SUGGEST_PLACEMENT,
} from '@platform/constants/ai-assistance';
import { SIZE } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { ALT_SUGGESTED_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useRef } from 'react';

import { imageAltCaptionVariants } from './image-alt-caption-variants';
import { useImageAltSuggest } from './use-image-alt-suggest';

const { IMAGE_ALT } = AI_ASSIST_FIELD;

type TImageAltCaptionProps = Pick<
  TRichTextInsertPreviewProps,
  'form' | 'onUpdate'
> & {
  imageKey: string;
  assetId: TMaybeUndefined<string>;
  alt: TMaybeUndefined<string>;
  isSuggested: boolean;
  imageAlts: TImageAltAssist;
};

export const ImageAltCaption = ({
  imageKey,
  assetId,
  alt,
  isSuggested,
  imageAlts,
  form,
  onUpdate,
}: TImageAltCaptionProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const tAi = useTranslations('postEditor.aiAssist');
  const usedUpId = useId();
  const editRef = useRef<HTMLButtonElement>(null);
  const { rootRef, keepRef, isDecorative, outcome, suggest } =
    useImageAltSuggest({ imageKey, assetId, alt, imageAlts, onUpdate });
  const isWriting = imageAlts.isWriting(imageKey);
  const isMarked = Boolean(alt) && isSuggested && !isWriting;
  const { root, row } = imageAltCaptionVariants();

  const keep = () => {
    onUpdate({ [ALT_SUGGESTED_FIELD]: undefined });
    editRef.current?.focus();
  };

  return (
    <div ref={rootRef} className={root()}>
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
              ref={keepRef}
              size={SIZE.XS}
              hasPendingRoom={false}
              onClick={keep}
            >
              {tAi('keep')}
            </Button>
          </>
        )}
        <Button
          ref={editRef}
          size={SIZE.XS}
          hasPendingRoom={false}
          aria-label={t(
            alt
              ? IMAGE_INSERT_COPY_KEY.EDIT_ALT_TEXT_LABEL
              : IMAGE_INSERT_COPY_KEY.WRITE_ALT_TEXT_LABEL,
          )}
          aria-expanded={form.isOpen}
          aria-controls={form.isOpen ? form.formId : undefined}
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
        outcome={outcome}
      />
      {isDecorative && !alt && (
        <Text variant="meta">{tAi('decorativeImage')}</Text>
      )}
    </div>
  );
};
