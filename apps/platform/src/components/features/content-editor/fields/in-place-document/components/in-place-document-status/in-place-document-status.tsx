'use client';

import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { inPlaceDocumentStatusVariants } from './in-place-document-status-variants';

type TInPlaceDocumentStatusProps = {
  onRetry?: () => void;
};

export const InPlaceDocumentStatus = ({
  onRetry,
}: TInPlaceDocumentStatusProps) => {
  const t = useTranslations('inPlaceDocument');

  return (
    <div role={ARIA_ROLE.STATUS} className={inPlaceDocumentStatusVariants()}>
      <Text variant="meta" as="span">
        {onRetry ? t('loadFailed') : t('loading')}
      </Text>
      {onRetry && (
        <Button size={SIZE.XS} onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </div>
  );
};
