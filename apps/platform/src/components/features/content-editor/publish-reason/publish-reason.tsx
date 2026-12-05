import { Text } from '@platform/components/shared/text';
import type { IWithClassName } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TPublishReasonProps = IWithClassName & {
  id: string;
  isShown: boolean;
};

export const PublishReason = ({
  id,
  isShown,
  className,
}: TPublishReasonProps) => {
  const t = useTranslations('contentEditor.publish');

  if (!isShown) {
    return null;
  }

  return (
    <Text as="span" variant="meta" id={id} className={className}>
      {t('nothingToPublish')}
    </Text>
  );
};
