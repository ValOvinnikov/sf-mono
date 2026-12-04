'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { useLanguageFieldHref } from '@platform/components/features/content-editor/content-document-form/use-language-field-href';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { readContentValueAt } from '@platform/utils/content-value-at/content-value-at';
import { localizedFieldNotes } from '@platform/utils/localized-field-notes/localized-field-notes';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';
import type { TContentPath } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';

import { localizedFieldVariants } from './localized-field-variants';

export type TLocalizedFieldProps = IWithChildren & {
  path: TContentPath;
  label: string;
  canFocusField: boolean;
};

export const LocalizedField = ({
  path,
  label,
  canFocusField,
  children,
}: TLocalizedFieldProps) => {
  const t = useTranslations('contentDocumentForm.localized');
  const tLanguage = useTranslations('languageNames');
  const { document, language, context } = useContentDocumentForm();
  const { defaultLanguage } = context;
  const offered = useContentLanguage()?.offered ?? [];
  const hrefOf = useLanguageFieldHref();
  const { missingIn, fallbackText } = localizedFieldNotes(
    readContentValueAt(document, path),
    { language, defaultLanguage, offered },
  );

  return (
    <>
      <Fragment key={language}>{children}</Fragment>
      {(hasLength(missingIn) || fallbackText) && (
        <div className={localizedFieldVariants()}>
          {missingIn.map((missing) => {
            const name = tLanguage(missing);

            return (
              <Text key={missing} variant="meta">
                {t.rich('missingIn', {
                  language: name,
                  link: (chunks) => (
                    <TextLink
                      href={hrefOf(missing, canFocusField ? path : undefined)}
                      aria={{
                        label: t('missingInLinkLabel', {
                          language: name,
                          field: label,
                        }),
                      }}
                    >
                      {chunks}
                    </TextLink>
                  ),
                })}
              </Text>
            );
          })}
          {fallbackText && (
            <Text variant="meta">
              {t.rich('fallback', {
                defaultLanguage: tLanguage(defaultLanguage),
                text: fallbackText,
                preview: (chunks) => (
                  <span lang={LOCALE_BCP47_TAGS[defaultLanguage]}>
                    {chunks}
                  </span>
                ),
              })}
            </Text>
          )}
        </div>
      )}
    </>
  );
};
