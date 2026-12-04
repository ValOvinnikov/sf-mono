'use client';

import type { TBlockCard } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/use-block-card';
import { RichTextBlockCardMoreActions } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card-more-actions/rich-text-block-card-more-actions';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { blockCardActionList } from './block-card-action-list';
import { richTextBlockCardActionsVariants } from './rich-text-block-card-actions-variants';

type TRichTextBlockCardActionsProps = {
  card: TBlockCard;
  hasForm: boolean;
};

export const RichTextBlockCardActions = ({
  card,
  hasForm,
}: TRichTextBlockCardActionsProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const isMdUp = useMediaQuery(MEDIA_QUERY.MD_UP);
  const actions = blockCardActionList(card, hasForm, t);

  if (!isMdUp) {
    return <RichTextBlockCardMoreActions actions={actions} />;
  }

  return (
    <div className={richTextBlockCardActionsVariants()}>
      {actions.map(({ id, label, onSelect, isDisabled, ref, controls }) => (
        <Button
          key={id}
          ref={ref}
          size={SIZE.XS}
          variant={BUTTON_VARIANT.SECONDARY}
          isDisabled={isDisabled}
          aria-expanded={controls?.isExpanded}
          aria-controls={controls?.id}
          onClick={onSelect}
        >
          {label}
        </Button>
      ))}
    </div>
  );
};
