'use client';

import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { Button } from '@platform/components/shared/button';
import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import { useId, useTransition } from 'react';

import { useWriteSummary } from './use-write-summary';

type TWriteSummaryControlProps = { summary: TPostSummaryControl };

export const WriteSummaryControl = ({ summary }: TWriteSummaryControlProps) => {
  const t = useTranslations('postEditor.summary.write');
  const { isOffered, hasSummary, left, lockReason, write } =
    useWriteSummary(summary);
  const [isPending, startTransition] = useTransition();
  const lockReasonId = useId();

  if (!isOffered) return null;

  const hint = !lockReason && <Text variant="meta">{t('hint')}</Text>;

  if (hasSummary) {
    return (
      <ConfirmDialog
        onConfirm={async () => {
          await write();
          return okResult();
        }}
      >
        <ConfirmDialog.Trigger
          variant={BUTTON_VARIANT.SECONDARY}
          size={SIZE.SM}
          disabledReason={lockReason}
        >
          {t('again')}
        </ConfirmDialog.Trigger>
        {hint}
        {!lockReason && (
          <ConfirmDialog.Content
            title={t('confirmTitle')}
            description={t('confirmBody', { left })}
            confirmButtonLabel={t('again')}
            confirmingButtonLabel={t('writing')}
          />
        )}
      </ConfirmDialog>
    );
  }

  return (
    <>
      <Button
        variant={BUTTON_VARIANT.SECONDARY}
        size={SIZE.SM}
        isPending={isPending}
        pendingLabel={t('writing')}
        isAriaDisabled={Boolean(lockReason)}
        aria-describedby={lockReason && lockReasonId}
        onClick={() => startTransition(write)}
      >
        {t('one')}
      </Button>
      {hint}
      {lockReason && (
        <Text id={lockReasonId} variant="meta">
          {lockReason}
        </Text>
      )}
    </>
  );
};
