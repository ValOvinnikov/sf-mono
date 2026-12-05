import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TNewContentDocumentResult } from '@platform/server/content/content-document-action-input';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TMenuLinks } from '@platform/utils/menu-items/menu-link-row';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { useNewContentFailureToast } from '@platform/utils/use-new-content-document/use-new-content-document';
import { isOutcomeSuccess } from '@shinefold/config';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { useCallback, useMemo, useState } from 'react';

import type { TMenuLinksActions } from './menu-links-context';

export const useMenuLinksState = (
  initial: TMenuLinks,
  createLinkDocument: () => Promise<TNewContentDocumentResult>,
): TMenuLinksActions => {
  const { rememberReferences } = useContentDocumentForm();
  const showFailure = useNewContentFailureToast();
  const [links, setLinks] = useState(initial.links);
  const [pages, setPages] = useState(initial.pages);

  const report = useCallback(
    (link: TContentDocument, linkPages: TReferencedDocuments) => {
      setLinks((current) => ({ ...current, [link._id]: link }));
      setPages((current) => ({ ...current, ...linkPages }));
    },
    [],
  );

  const createLink = useCallback(async (): Promise<TMaybeUndefined<string>> => {
    const result = await createLinkDocument();
    if (!isOutcomeSuccess(result)) {
      showFailure(result, 'createFailed');
      return undefined;
    }
    const { id } = result;
    rememberReferences([
      {
        id,
        type: LINK_DOCUMENT_TYPE,
        title: undefined,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      },
    ]);

    return id;
  }, [createLinkDocument, rememberReferences, showFailure]);

  return useMemo(
    () => ({ links, pages, report, createLink }),
    [links, pages, report, createLink],
  );
};
