import {
  type TDocumentRevertActions,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { useReloadEditorDocument } from '@platform/components/features/content-editor/editor-document-provider';
import {
  CONTENT_REVERT,
  CONTENT_REVERT_REFUSAL,
  type TContentRevert,
  type TContentRevertCopy,
} from '@platform/constants/content-revert';
import { useToast } from '@platform/context/toast-provider';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import type { TRevertContentResult } from '@platform/server/content/revert-content-result';
import { isDocumentInUseRefusal } from '@platform/utils/document-in-use-refusal/document-in-use-refusal';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { okResult } from '@shinefold/utils/result';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export const useDocumentRevert = (
  { unpublish, discardChanges }: TDocumentRevertActions,
  copyKeyOf: (revert: TContentRevert) => TContentRevertCopy,
) => {
  const t = useTranslations('contentEditor.revert');
  const toast = useToast();
  const reload = useReloadEditorDocument();
  const { draftSave, markUnpublished } = useContentDocumentForm();
  const [revert, setRevert] = useState<TContentRevert>(
    CONTENT_REVERT.UNPUBLISH,
  );
  const [inUsePlaces, setInUsePlaces] = useState<
    readonly TDocumentInUsePlace[]
  >([]);

  const finishUnpublish = (revision: number) => {
    draftSave.adoptRevision(revision);
    markUnpublished();
    draftSave.resumeSaving();
    toast.success({
      message: t(`${copyKeyOf(CONTENT_REVERT.UNPUBLISH)}.done`),
    });
  };

  const finishDiscard = async () => {
    if (await reload()) toast.success({ message: t('DISCARD.done') });
    else toast.error({ message: t('DISCARD.reloadFailed') });
  };

  const fail = (result: TRevertContentResult) => {
    draftSave.resumeSaving();
    if (isDocumentInUseRefusal(result)) {
      setInUsePlaces(result.places);
    } else if (
      isOutcomeRefused(result) &&
      result.reason === CONTENT_REVERT_REFUSAL.CHANGED_ELSEWHERE
    ) {
      draftSave.noteChangedElsewhere(result.values ?? {});
    } else {
      toast.error({ message: t(`${copyKeyOf(revert)}.failed`) });
    }
  };

  return {
    revert,
    inUsePlaces,
    clearInUsePlaces: () => setInUsePlaces([]),
    choose: setRevert,
    confirm: async () => {
      const isUnpublish = revert === CONTENT_REVERT.UNPUBLISH;
      const action = isUnpublish ? unpublish : discardChanges;
      const result = await draftSave.runInsteadOfSave((revision) =>
        settleAction(action({ revision })),
      );

      if (!isOutcomeSuccess(result)) fail(result);
      else if (isUnpublish) finishUnpublish(result.revision);
      else await finishDiscard();

      return okResult();
    },
  };
};
