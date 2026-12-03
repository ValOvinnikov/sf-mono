import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useReloadEditorDocument } from '@platform/components/features/content-editor/editor-document-provider';
import {
  CONTENT_REVERT,
  CONTENT_REVERT_REFUSAL,
  type TContentRevert,
} from '@platform/constants/content-revert';
import { useToast } from '@platform/context/toast-provider';
import type { TDocumentRevertActions } from '@platform/server/content/revert-content-result';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export const useDocumentRevert = ({
  unpublish,
  discardChanges,
}: Partial<TDocumentRevertActions>) => {
  const t = useTranslations('contentEditor.revert');
  const toast = useToast();
  const reload = useReloadEditorDocument();
  const { draftSave, markUnpublished } = useContentDocumentForm();
  const [revert, setRevert] = useState<TContentRevert>(
    CONTENT_REVERT.UNPUBLISH,
  );

  const finish = async (revision: number) => {
    if (revert === CONTENT_REVERT.UNPUBLISH) {
      draftSave.adoptUnpublished(revision);
      markUnpublished();
    } else {
      await reload();
    }
    toast.success({ message: t(`${revert}.done`) });
  };

  return {
    revert,
    choose: setRevert,
    confirm: async () => {
      const action =
        revert === CONTENT_REVERT.UNPUBLISH ? unpublish : discardChanges;
      if (!action) return okResult();

      const result = await draftSave.runInsteadOfSave((revision) =>
        settleAction(action({ revision })),
      );

      if (isOutcomeSuccess(result)) {
        await finish(result.revision);
      } else if (
        isOutcomeRefused(result) &&
        result.reason === CONTENT_REVERT_REFUSAL.CHANGED_ELSEWHERE
      ) {
        draftSave.noteChangedElsewhere(result.values ?? {});
      } else {
        toast.error({ message: t(`${revert}.failed`) });
      }

      return okResult();
    },
  };
};
