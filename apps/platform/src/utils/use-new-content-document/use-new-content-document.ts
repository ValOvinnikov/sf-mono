import {
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

export const REFUSAL_KEYS = {
  [CONTENT_DOCUMENT_REFUSAL.NOT_FOUND]: 'refusal.NOT_FOUND',
  [CONTENT_DOCUMENT_REFUSAL.ARCHIVED]: 'refusal.ARCHIVED',
} as const satisfies Record<TContentDocumentRefusal, string>;

type TFailureKey = 'createFailed' | 'duplicateFailed';

export const useNewContentDocument = (listPath: string) => {
  const t = useTranslations('contentList');
  const toast = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const open = (
    request: () => Promise<TNewContentDocumentResult>,
    failureKey: TFailureKey,
  ) => {
    startTransition(async () => {
      const result = await request();

      if (isOutcomeSuccess(result)) {
        router.push(contentDocumentHref(listPath, result.id));
        return;
      }

      toast.error({
        message: isOutcomeRefused(result)
          ? t(REFUSAL_KEYS[result.reason])
          : t(failureKey),
      });
    });
  };

  return { isPending, open };
};
