import { TRANSLATION_STATE } from '@platform/constants/content-language';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { useToast } from '@platform/context/toast-provider';
import { usePathname, useRouter } from '@platform/i18n/navigation';
import { createTranslationAction } from '@platform/server/content/create-translation-action';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { navigateTo } from '@platform/utils/navigate-to/navigate-to';
import { REFUSAL_KEYS } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import type { TTranslationSource } from './translation-source';

export const useCreateTranslation = (
  { tenantId, section, documentId }: TTranslationSource,
  language: TLocaleIsoCode,
) => {
  const t = useTranslations('contentLanguage');
  const tLanguage = useTranslations('languageNames');
  const tList = useTranslations('contentList');
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const languageState = useContentLanguage();
  const [isPending, startTransition] = useTransition();

  const create = () => {
    startTransition(async () => {
      const result = await createTranslationAction(
        tenantId,
        section,
        documentId,
        language,
      );

      if (isOutcomeSuccess(result)) {
        const parentPath = pathname.slice(0, pathname.lastIndexOf('/'));
        const tag =
          languageState &&
          contentLanguageTag({
            current: language,
            defaultLanguage: languageState.defaultLanguage,
          });
        navigateTo(
          router,
          withContentLanguageParam(
            contentDocumentHref(parentPath, result.id),
            tag,
          ),
        );
        return;
      }

      if (
        isOutcomeRefused(result) &&
        result.reason === TRANSLATION_STATE.IN_TRASH
      ) {
        router.refresh();
        return;
      }

      if (
        isOutcomeRefused(result) &&
        result.reason === CONTENT_DOCUMENT_REFUSAL.AT_CEILING
      ) {
        toast.error({
          message: tList(REFUSAL_KEYS[CONTENT_DOCUMENT_REFUSAL.AT_CEILING]),
        });
        return;
      }

      toast.error({
        message: t('createFailed', { language: tLanguage(language) }),
      });
    });
  };

  return { isPending, create };
};
