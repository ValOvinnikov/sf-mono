import type { TAuthorLinkFieldError } from '@platform/constants/author-link';
import { useRouter } from '@platform/i18n/navigation';
import {
  linkAuthorAction,
  type TAuthorLinkChoice,
} from '@platform/server/content/link-author-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { useNewContentFailureToast } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeInvalid, isOutcomeSuccess } from '@shinefold/config';
import type {
  TMaybeUndefined,
  TReasonedFailure,
} from '@shinefold/config/types';
import { useState, useTransition } from 'react';

export const useAuthorLink = (
  tenantId: string,
  create: (type: string) => void,
) => {
  const router = useRouter();
  const showFailure = useNewContentFailureToast();
  const [askingFor, setAskingFor] = useState<TMaybeUndefined<string>>();
  const [nameError, setNameError] =
    useState<TMaybeUndefined<TReasonedFailure<TAuthorLinkFieldError>>>();
  const [isPending, startTransition] = useTransition();

  const ask = (type: string) => {
    setNameError(undefined);
    setAskingFor(type);
  };

  const createAsked = (type: string) => {
    setAskingFor(undefined);
    create(type);
  };

  const skip = () => {
    if (askingFor) createAsked(askingFor);
  };

  const link = (choice: TAuthorLinkChoice) => {
    if (!askingFor) return;
    const type = askingFor;

    startTransition(async () => {
      const result = await settleAction(linkAuthorAction(tenantId, choice));
      if (isOutcomeSuccess(result)) {
        router.refresh();
        createAsked(type);
        return;
      }
      if (isOutcomeInvalid(result)) {
        setNameError(result.fieldErrors.name);
        return;
      }
      showFailure(result, 'createFailed');
    });
  };

  return {
    isOpen: Boolean(askingFor),
    isPending,
    nameError,
    ask,
    skip,
    link,
    clearNameError: () => setNameError(undefined),
  };
};
