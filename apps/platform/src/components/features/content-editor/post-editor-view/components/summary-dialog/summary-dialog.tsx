'use client';

import { contentProblemMessage } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { Spinner } from '@platform/components/shared/spinner';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TSavePostSummary } from '@platform/server/content/save-post-summary-result';
import {
  contentFieldCopyKey,
  contentModelCopy,
} from '@platform/utils/content-model-copy/content-model-copy';
import { ALERT_TYPE } from '@shinefold/config';
import { POST_SUMMARY_MAX_WORDS } from '@shinefold/config/constants';
import {
  POST_TAKEAWAYS_FIELD,
  POST_TAKEAWAYS_SUMMARY_FIELD,
} from '@shinefold/config/content-model';
import { postTakeawaysType } from '@shinefold/config/content-model/objects/post-takeaways';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { SUMMARY_SHAPE } from './summary-shape';
import { useSummaryDialog } from './use-summary-dialog';

const SUMMARY_PATH = [POST_TAKEAWAYS_FIELD, POST_TAKEAWAYS_SUMMARY_FIELD];

const SUMMARY_COPY_KEY = contentFieldCopyKey(
  postTakeawaysType.name,
  POST_TAKEAWAYS_SUMMARY_FIELD,
);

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
  const tContentModel = useTranslations('contentModel');
  const dialog = useSummaryDialog({
    stored,
    save,
    onSaved,
    onChangedElsewhere: onClose,
  });
  const { problem, isPending } = dialog;

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(nextIsOpen) => !nextIsOpen && onClose()}
      isPending={isPending}
      heading={{
        title: t('title'),
        description: t('dialog.wordCount', {
          count: dialog.wordCount,
          max: POST_SUMMARY_MAX_WORDS,
        }),
      }}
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
            hint: tContentModel(contentModelCopy.help(SUMMARY_COPY_KEY)),
            error:
              problem &&
              contentProblemMessage(tContentModel, SUMMARY_COPY_KEY, problem),
            control: { isLabelHidden: true },
          }}
          shape={SUMMARY_SHAPE}
          path={SUMMARY_PATH}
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
