'use client';

import { useHasDraft } from '@platform/components/features/content-editor/publish-action';
import { Text } from '@platform/components/shared/text';
import type { IWithClassName } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TPublishReasonProps = IWithClassName & {
  id: string;
};

export const PublishReason = ({ id, className }: TPublishReasonProps) => {
  const t = useTranslations('contentEditor.publish');
  const hasDraft = useHasDraft();

  if (hasDraft) {
    return null;
  }

  return (
    <Text as="span" variant="meta" id={id} className={className}>
      {t('nothingToPublish')}
    </Text>
  );
};
