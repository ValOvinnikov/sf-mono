import {
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import { useContentLanguageTag } from '@platform/context/content-language-provider';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import { navigateTo } from '@platform/utils/navigate-to/navigate-to';
import {
  type ACTION_OUTCOME,
  isOutcomeRefused,
  isOutcomeSuccess,
  type TOutcome,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useCallback, useTransition } from 'react';

export const REFUSAL_KEYS = {
  [CONTENT_DOCUMENT_REFUSAL.NOT_FOUND]: 'refusal.NOT_FOUND',
  [CONTENT_DOCUMENT_REFUSAL.ARCHIVED]: 'refusal.ARCHIVED',
  [CONTENT_DOCUMENT_REFUSAL.PERMANENT]: 'refusal.PERMANENT',
  [CONTENT_DOCUMENT_REFUSAL.OWNER_ONLY]: 'refusal.OWNER_ONLY',
  [CONTENT_DOCUMENT_REFUSAL.AT_CEILING]: 'refusal.AT_CEILING',
} as const satisfies Record<TContentDocumentRefusal, string>;

export type TNewContentFailureKey =
  | 'createFailed'
  | 'duplicateFailed'
  | 'startPostFailed'
  | 'personLink.changeFailed'
  | 'renameFailed';

type TNewContentFailure =
  | { outcome: typeof ACTION_OUTCOME.REFUSED; reason: TContentDocumentRefusal }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export const useNewContentFailureToast = () => {
  const t = useTranslations('contentList');
  const toast = useToast();

  return useCallback(
    (result: TNewContentFailure, failureKey: TNewContentFailureKey) =>
      toast.error({
        message: isOutcomeRefused(result)
          ? t(REFUSAL_KEYS[result.reason])
          : t(failureKey),
      }),
    [t, toast],
  );
};

export const useNewContentDocument = (listPath: TMaybeUndefined<string>) => {
  const showFailure = useNewContentFailureToast();
  const router = useRouter();
  const languageTag = useContentLanguageTag();
  const [isPending, startTransition] = useTransition();

  const open = (
    request: () => Promise<TNewContentDocumentResult>,
    failureKey: TNewContentFailureKey,
    hrefOf: (id: string) => TMaybeUndefined<string> = (id) =>
      listPath && contentDocumentHref(listPath, id),
  ) => {
    startTransition(async () => {
      const result = await request();

      if (isOutcomeSuccess(result)) {
        const href = hrefOf(result.id);
        if (href) {
          navigateTo(router, withContentLanguageParam(href, languageTag));
        }
        return;
      }

      showFailure(result, failureKey);
    });
  };

  return { isPending, open };
};
