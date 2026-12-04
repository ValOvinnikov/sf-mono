import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { TMenuLinks } from '@platform/utils/menu-items/menu-link-row';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { useCallback, useMemo, useState } from 'react';

import type { TMenuLinksActions } from './menu-links-context';

export const useMenuLinksState = (
  initial: TMenuLinks,
  createLinkDocument: () => Promise<TMaybeUndefined<string>>,
): TMenuLinksActions => {
  const { rememberReferences } = useContentDocumentForm();
  const [links, setLinks] = useState(initial.links);
  const [pages, setPages] = useState(initial.pages);

  const report = useCallback(
    (link: TContentDocument, linkPages: TReferencedDocuments) => {
      setLinks((current) => ({ ...current, [link._id]: link }));
      setPages((current) => ({ ...current, ...linkPages }));
    },
    [],
  );

  const createLink = useCallback(async () => {
    const id = await createLinkDocument();
    if (id) {
      rememberReferences([
        {
          id,
          type: LINK_DOCUMENT_TYPE,
          title: undefined,
          status: CONTENT_DOCUMENT_STATUS.DRAFT,
        },
      ]);
    }

    return id;
  }, [createLinkDocument, rememberReferences]);

  return useMemo(
    () => ({ links, pages, report, createLink }),
    [links, pages, report, createLink],
  );
};
