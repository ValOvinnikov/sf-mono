import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useToast } from '@platform/context/toast-provider';
import { usePathname, useRouter } from '@platform/i18n/navigation';
import type { TCreateContentDocument } from '@platform/server/content/create-content-document-action';
import type {
  TLoadContentDraft,
  TReloadedContentDocument,
} from '@platform/server/content/load-content-draft-action';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeSuccess } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

export type TChangedElsewhereActions = {
  loadDraft: TLoadContentDraft;
  createContent: TCreateContentDocument;
};

type TChangedElsewhereChoice = TChangedElsewhereActions & {
  onLoaded: (reloaded: TReloadedContentDocument) => void;
};

export const useChangedElsewhereChoice = ({
  loadDraft,
  createContent,
  onLoaded,
}: TChangedElsewhereChoice) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const toast = useToast();
  const { document } = useContentDocumentForm();
  const pathname = usePathname();
  const router = useRouter();
  const copy = useNewContentDocument(
    pathname.slice(0, pathname.lastIndexOf('/')),
  );
  const [isLoading, startLoading] = useTransition();

  return {
    isLoading,
    isCopying: copy.isPending,
    loadTheirs: () =>
      startLoading(async () => {
        const result = await loadDraft().catch(() => undefined);
        if (!result || !isOutcomeSuccess(result)) {
          toast.error({ message: t('loadFailed') });
          return;
        }
        onLoaded(result);
        router.refresh();
      }),
    keepMine: () =>
      copy.open(() => createContent(document._type, document), 'createFailed'),
  };
};
