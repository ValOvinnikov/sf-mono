'use client';

import { ChangedElsewhereAlert } from '@platform/components/features/content-editor/changed-elsewhere-alert';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';

import {
  type TChangedElsewhereChoice,
  useChangedElsewhereChoice,
} from './use-changed-elsewhere-choice';

export const ChangedElsewhereDialog = (
  choiceOptions: TChangedElsewhereChoice,
) => {
  const {
    document,
    draftSave: { changedElsewhere },
  } = useContentDocumentForm();
  const { isLoading, isCopying, loadTheirs, canKeepMine, keepMine } =
    useChangedElsewhereChoice(choiceOptions);

  return (
    <ChangedElsewhereAlert
      typeName={document._type}
      lastSave={changedElsewhere}
      loadTheirs={{
        isPending: isLoading,
        isAriaDisabled: isCopying,
        onClick: loadTheirs,
      }}
      keepMine={
        canKeepMine
          ? {
              isPending: isCopying,
              isAriaDisabled: isLoading,
              onClick: keepMine,
            }
          : undefined
      }
    />
  );
};
