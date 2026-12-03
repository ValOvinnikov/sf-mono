import type { TBlockCard } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/use-block-card';
import type { useTranslations } from 'next-intl';
import type { Ref } from 'react';

export type TBlockCardAction = {
  id: string;
  label: string;
  onSelect: () => void;
  isDisabled: boolean;
  ref?: Ref<HTMLButtonElement>;
  controls?: { id: string; isExpanded: boolean };
};

export const blockCardActionList = (
  card: TBlockCard,
  hasForm: boolean,
  t: ReturnType<typeof useTranslations<'contentEditor.richText.insert'>>,
): readonly TBlockCardAction[] => {
  const { message, isOpen, isFirst, isLast, editRef, formId } = card;
  const formActions: readonly TBlockCardAction[] = hasForm
    ? [
        ...(message
          ? [
              {
                id: 'fix',
                label: t('fix'),
                onSelect: card.fix,
                isDisabled: false,
              },
            ]
          : []),
        {
          id: 'edit',
          label: t(isOpen ? 'close' : 'edit'),
          onSelect: card.toggle,
          isDisabled: false,
          ref: editRef,
          controls: { id: formId, isExpanded: isOpen },
        },
      ]
    : [];

  return [
    ...formActions,
    {
      id: 'moveUp',
      label: t('moveUp'),
      onSelect: card.moveUp,
      isDisabled: isFirst,
    },
    {
      id: 'moveDown',
      label: t('moveDown'),
      onSelect: card.moveDown,
      isDisabled: isLast,
    },
    {
      id: 'remove',
      label: t('remove'),
      onSelect: card.remove,
      isDisabled: false,
    },
  ];
};
