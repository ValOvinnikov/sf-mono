'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { Text } from '@platform/components/shared/text';
import { useContentLanguage } from '@platform/context/content-language-provider';
import {
  linkNotedPageId,
  pageLanguageNotes,
  type TPageLanguages,
} from '@platform/utils/link-page-languages/link-page-languages';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { linkPageLanguagesNoteVariants } from './link-page-languages-note-variants';
import { usePageLanguages } from './use-page-languages';

export type TLinkPageLanguagesNoteProps = {
  initial: TMaybeUndefined<TPageLanguages>;
};

export const LinkPageLanguagesNote = ({
  initial,
}: TLinkPageLanguagesNoteProps) => {
  const t = useTranslations('contentLanguage');
  const tLanguage = useTranslations('languageNames');
  const languages = useContentLanguage();
  const { document, references } = useContentDocumentForm();
  const pageId =
    languages &&
    linkNotedPageId(document, references.documents, languages.offered);
  const versions = usePageLanguages(references.tenantId, pageId, initial);
  const notes =
    languages && versions ? pageLanguageNotes(versions, languages) : [];

  if (!languages || !hasLength(notes)) return null;

  const defaultLanguage = tLanguage(languages.defaultLanguage);

  return (
    <div className={linkPageLanguagesNoteVariants()}>
      {notes.map(({ language, isUnpublished }) => (
        <Text key={language} variant="meta">
          {t(
            isUnpublished
              ? 'unpublishedDestination'
              : 'untranslatedDestination',
            {
              language: tLanguage(language),
              defaultLanguage,
            },
          )}
        </Text>
      ))}
    </div>
  );
};
