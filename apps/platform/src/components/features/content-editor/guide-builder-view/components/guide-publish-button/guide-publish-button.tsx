'use client';

import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

export type TGuidePublishButtonProps = {
  changeCount: number;
  isPending: boolean;
  onPublish: () => void;
};

export const GuidePublishButton = ({
  changeCount,
  isPending,
  onPublish,
}: TGuidePublishButtonProps) => {
  const t = useTranslations('guide');
  const tPublish = useTranslations('contentEditor.publish');
  const reasonId = useId();

  return (
    <>
      {!changeCount && (
        <Text as="span" variant="meta" id={reasonId}>
          {tPublish('nothingToPublish')}
        </Text>
      )}
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        size={SIZE.LG}
        isAriaDisabled={!changeCount}
        aria-describedby={changeCount ? undefined : reasonId}
        isPending={isPending}
        pendingLabel={tPublish('publishing')}
        onClick={onPublish}
      >
        {t('publishChanges', { count: changeCount })}
      </Button>
    </>
  );
};
