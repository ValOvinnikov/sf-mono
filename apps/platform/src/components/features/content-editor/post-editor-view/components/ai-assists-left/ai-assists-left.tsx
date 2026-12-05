import { Text } from '@platform/components/shared/text';
import type { IWithClassName } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TAiAssistsLeftProps = IWithClassName & {
  allowance: { left: number; total: number };
};

export const AiAssistsLeft = ({
  allowance,
  className,
}: TAiAssistsLeftProps) => {
  const t = useTranslations('postEditor.aiAssist');

  return (
    <Text as="span" variant="meta" className={className}>
      {t('count', allowance)}
    </Text>
  );
};
