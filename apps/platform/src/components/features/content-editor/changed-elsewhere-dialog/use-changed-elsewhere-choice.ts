import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import type { TCreateContentDocument } from '@platform/server/content/create-content-document-action';
import type { TLoadContentDraft } from '@platform/server/content/load-content-draft-action';
import type { TReloadedContentDocument } from '@platform/server/content/reload-content-document';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

import { changedElsewhereSection } from './changed-elsewhere-section';

export type TChangedElsewhereActions = {
  loadDraft: TLoadContentDraft;
  createContent?: TCreateContentDocument;
};

export type TChangedElsewhereChoice = TChangedElsewhereActions & {
  listHref?: string;
  onLoaded: (reloaded: TReloadedContentDocument) => void;
};

export const useChangedElsewhereChoice = ({
  loadDraft,
  createContent,
  listHref,
  onLoaded,
}: TChangedElsewhereChoice) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const toast = useToast();
  const { document } = useContentDocumentForm();
  const router = useRouter();
  const copy = useNewContentDocument(listHref ?? '');
  const [isLoading, startLoading] = useTransition();

  return {
    isLoading,
    isCopying: copy.isPending,
    loadTheirs: () =>
      startLoading(async () => {
        const result = await loadDraft().catch(() => undefined);
        if (result && isOutcomeRefused(result)) {
          toast.info({
            message: t(`trashed.${changedElsewhereSection(document._type)}`),
          });
          if (listHref) router.push(listHref);
          return;
        }
        if (!result || !isOutcomeSuccess(result)) {
          toast.error({ message: t('loadFailed') });
          return;
        }
        onLoaded(result);
        router.refresh();
      }),
    canKeepMine:
      Boolean(createContent && listHref) &&
      !isPermanentContentType(document._type),
    keepMine: () =>
      createContent &&
      copy.open(() => createContent(document._type, document), 'createFailed'),
  };
};
