import { ContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form';
import { LinkPageLanguagesNote } from '@platform/components/features/content-editor/link-page-languages-note';
import { INTERNAL_REFERENCE_FIELD } from '@platform/utils/link-document-type/link-document-type';
import type { ComponentProps } from 'react';

type TLinkDocumentFormProps = Pick<
  ComponentProps<typeof LinkPageLanguagesNote>,
  'initial'
>;

export const LinkDocumentForm = ({ initial }: TLinkDocumentFormProps) => (
  <ContentDocumentForm
    afterField={{
      [INTERNAL_REFERENCE_FIELD]: <LinkPageLanguagesNote initial={initial} />,
    }}
  />
);
