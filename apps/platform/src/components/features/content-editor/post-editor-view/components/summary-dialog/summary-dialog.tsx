'use client';

import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { Spinner } from '@platform/components/shared/spinner';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TSavePostSummary } from '@platform/server/content/save-post-summary-action';
import { ALERT_TYPE } from '@shinefold/config';
import { POST_SUMMARY_MAX_WORDS } from '@shinefold/config/constants';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { SUMMARY_SHAPE } from './summary-shape';
import { useSummaryDialog } from './use-summary-dialog';

type TSummaryDialogProps = {
  isOpen: boolean;
  stored: TMaybeUndefined<TPostSummary>;
  save: TSavePostSummary;
  onClose: () => void;
  onSaved: () => void;
};

export const SummaryDialog = ({
  isOpen,
  stored,
  save,
  onClose,
  onSaved,
}: TSummaryDialogProps) => {
  const t = useTranslations('postEditor.summary');
  const dialog = useSummaryDialog({ stored, save, onSaved });
  const { problem, isPending } = dialog;

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && onClose()}
      isPending={isPending}
      heading={{ title: t('title'), description: t('dialog.description') }}
      footer={
        <>
          <Button
            variant={BUTTON_VARIANT.SECONDARY}
            isDisabled={isPending}
            onClick={onClose}
          >
            {t('dialog.cancel')}
          </Button>
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            isAriaDisabled={!dialog.canSave}
            isPending={isPending}
            onClick={() => void dialog.save()}
          >
            {t('dialog.save')}
          </Button>
        </>
      }
    >
      {stored && SUMMARY_SHAPE ? (
        <RichTextField
          formField={{
            label: t('title'),
            hint: t('dialog.wordCount', {
              count: dialog.wordCount,
              max: POST_SUMMARY_MAX_WORDS,
            }),
            error:
              problem && t(`dialog.problems.${problem.reason}`, problem.values),
            control: { isLabelHidden: true },
          }}
          shape={SUMMARY_SHAPE}
          value={dialog.summary}
          onChange={dialog.change}
          isReadOnly={false}
        />
      ) : (
        <Spinner label={t('dialog.loading')} hasLabel={true} />
      )}
      {dialog.hasFailed && (
        <Alert type={ALERT_TYPE.ERROR} title={t('dialog.saveFailed')} />
      )}
    </Dialog>
  );
};
