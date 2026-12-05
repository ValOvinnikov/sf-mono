'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider/post-ai-assist-context';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { focusFieldEntry } from '@platform/utils/focus-field-entry/focus-field-entry';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { ICONS } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { aiSuggestedTagsVariants } from './ai-suggested-tags-variants';

const focusAfterChip = (chip: HTMLElement, isLastPlace: boolean) => {
  const neighbour =
    !isLastPlace &&
    [chip.nextElementSibling, chip.previousElementSibling].find(
      (each) => each instanceof HTMLButtonElement,
    );
  if (neighbour) neighbour.focus();
  else focusFieldEntry(chip);
};

export const AiSuggestedTags = () => {
  const t = useTranslations('postEditor.aiAssist');
  const { ai } = usePostAiAssist();
  const { references } = useContentDocumentForm();
  const { titleOf } = useReferenceCopy();
  const { row, lead, chip, noneFit } = aiSuggestedTagsVariants();
  const { tags } = ai;

  if (!tags || ai.isWriting(AI_ASSIST_FIELD.TAGS)) return null;
  if (tags.isNoneFit) {
    return <span className={noneFit()}>{t('noTagFits')}</span>;
  }
  if (!hasLength(tags.suggested)) return null;

  return (
    <div
      role={ARIA_ROLE.GROUP}
      aria-label={t('suggestedTags')}
      className={row()}
    >
      <span className={lead()}>{t('suggestedLead')}</span>
      {tags.suggested.map((id) => {
        const document = references.documents[id];
        if (!document) return null;
        const title = titleOf(document);

        return (
          <Button
            key={id}
            variant={BUTTON_VARIANT.UNSTYLED}
            aria-label={t('addSuggestedTag', { title })}
            onClick={({ currentTarget }) => {
              focusAfterChip(currentTarget, tags.hasOnePlaceLeft);
              tags.add(id);
            }}
            className={chip()}
          >
            <Icon name={ICONS.PLUS} size={ICON_SIZE.XS} />
            {title}
          </Button>
        );
      })}
    </div>
  );
};
