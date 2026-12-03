import type { TAuthorLinkFieldError } from '@platform/constants/author-link';
import { useToast } from '@platform/context/toast-provider';
import {
  linkAuthorAction,
  type TAuthorLinkChoice,
} from '@platform/server/content/link-author-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { REFUSAL_KEYS } from '@platform/utils/use-new-content-document/use-new-content-document';
import {
  isOutcomeInvalid,
  isOutcomeRefused,
  isOutcomeSuccess,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';

export const useAuthorLink = (
  tenantId: string,
  create: (type: string) => void,
) => {
  const t = useTranslations('contentList');
  const toast = useToast();
  const [askingFor, setAskingFor] = useState<TMaybeUndefined<string>>();
  const [nameError, setNameError] =
    useState<TMaybeUndefined<TAuthorLinkFieldError>>();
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
        createAsked(type);
        return;
      }
      if (isOutcomeInvalid(result)) {
        setNameError(result.fieldErrors.name?.reason);
        return;
      }
      toast.error({
        message: isOutcomeRefused(result)
          ? t(REFUSAL_KEYS[result.reason])
          : t('createFailed'),
      });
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
