import { AuthorLinkDialog } from '@platform/components/features/content-editor/author-link-dialog';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { createGuideAction } from '@platform/server/content/create-guide-action';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { hasAuthorField } from '@platform/utils/author-field/author-field';
import {
  contentDocumentHref,
  guideHref,
} from '@platform/utils/content-editor-routes/content-editor-routes';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useAuthorLink } from '@platform/utils/use-author-link/use-author-link';
import {
  type TNewContentFailureKey,
  useNewContentDocument,
} from '@platform/utils/use-new-content-document/use-new-content-document';

export const useStartNewDocument = (
  { tenantId, section, listPath }: TContentListTarget,
  authorPrompt?: TAuthorPrompt,
  failureKey: TNewContentFailureKey = 'createFailed',
) => {
  const { isPending, open } = useNewContentDocument(listPath);
  const languageState = useContentLanguage();
  const languageTag = languageState && contentLanguageTag(languageState);

  const create = (type: string) =>
    open(
      () =>
        createContentDocumentAction(
          tenantId,
          section,
          type,
          undefined,
          languageTag,
        ),
      failureKey,
      (id) =>
        listPath &&
        withContentLanguageParam(
          contentDocumentHref(listPath, id),
          languageTag,
        ),
    );
  const authorLink = useAuthorLink(tenantId, create);
  const startGuide = () =>
    open(
      () => createGuideAction(tenantId),
      failureKey,
      (id) => listPath && guideHref(listPath, id),
    );

  const start = (type: string) =>
    authorPrompt && hasAuthorField(type) ? authorLink.ask(type) : create(type);

  const authorDialog = authorPrompt && (
    <AuthorLinkDialog
      isOpen={authorLink.isOpen}
      isPending={authorLink.isPending}
      prompt={authorPrompt}
      nameError={authorLink.nameError}
      onContinue={authorLink.link}
      onNameChange={authorLink.clearNameError}
      onSkip={authorLink.skip}
    />
  );

  return { isPending, start, startGuide, authorDialog };
};
