'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TLinkDialogRequest } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/use-link-annotation';
import type { TRichTextLinkHealth } from '@platform/constants/rich-text-link';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext, useState } from 'react';

import { useLinkCard } from './use-link-card';
import { useResolvedLinks } from './use-resolved-links';

type TRichTextLinksContext = ReturnType<typeof useLinkCard> & {
  tenantId: string;
  documentId: string;
  dialog: TMaybeUndefined<TLinkDialogRequest>;
  openDialog: (request: TLinkDialogRequest) => void;
  closeDialog: () => void;
  linkOf: (linkId: TMaybeUndefined<string>) => TMaybeUndefined<TRichTextLink>;
  healthOf: (linkId: TMaybeUndefined<string>) => TRichTextLinkHealth;
  rememberLink: (link: TRichTextLink) => void;
};

const RichTextLinksContext =
  createContext<TMaybeNull<TRichTextLinksContext>>(null);

type TRichTextLinksProviderProps = IWithChildren & {
  initialValue: readonly unknown[];
};

export const RichTextLinksProvider = ({
  initialValue,
  children,
}: TRichTextLinksProviderProps) => {
  const { document, references } = useContentDocumentForm();
  const { tenantId } = references;
  const [dialog, setDialog] = useState<TMaybeUndefined<TLinkDialogRequest>>();
  const resolvedLinks = useResolvedLinks(tenantId, initialValue);
  const linkCard = useLinkCard();

  return (
    <RichTextLinksContext
      value={{
        tenantId,
        documentId: document._id,
        dialog,
        openDialog: setDialog,
        closeDialog: () => setDialog(undefined),
        ...resolvedLinks,
        ...linkCard,
      }}
    >
      {children}
    </RichTextLinksContext>
  );
};

export const useRichTextLinks = (): TRichTextLinksContext => {
  const context = useContext(RichTextLinksContext);

  if (!context) {
    throw new Error(
      'useRichTextLinks must be used inside RichTextLinksProvider',
    );
  }

  return context;
};
