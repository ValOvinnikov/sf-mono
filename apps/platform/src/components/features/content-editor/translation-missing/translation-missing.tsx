'use client';

import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  TRANSLATION_STATE,
  type TTranslationState,
} from '@platform/constants/content-language';
import {
  useContentLanguage,
  useContentLanguageHref,
} from '@platform/context/content-language-provider';
import { usePathname } from '@platform/i18n/navigation';
import { contentSectionPathOf } from '@platform/utils/content-editor-routes/content-editor-routes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { translationMissingVariants } from './translation-missing-variants';
import type { TTranslationSource } from './translation-source';
import { useCreateTranslation } from './use-create-translation';

const COPY_KEYS = {
  [TRANSLATION_STATE.MISSING]: {
    title: 'missingTitle',
    description: 'missingDescription',
  },
  [TRANSLATION_STATE.IN_TRASH]: {
    title: 'trashTitle',
    description: 'trashDescription',
  },
  [TRANSLATION_STATE.BEING_ADDED]: {
    title: 'beingAddedTitle',
    description: 'beingAddedDescription',
  },
} as const satisfies Record<
  TTranslationState,
  { title: string; description: string }
>;

export type TTranslationMissingProps = {
  title: string;
  source: TTranslationSource;
  state: TTranslationState;
  archivedAt: TMaybeUndefined<Date>;
  back?: { href: string; label: string };
};

export const TranslationMissing = ({
  title,
  source,
  state,
  archivedAt,
  back,
}: TTranslationMissingProps) => {
  const t = useTranslations('contentLanguage');
  const tLanguage = useTranslations('languageNames');
  const tList = useTranslations('contentList');
  const pathname = usePathname();
  const language = useContentLanguage()?.current ?? source.language;
  const trashHref = useContentLanguageHref(
    contentSectionPathOf(pathname)(CONTENT_SECTION.TRASH),
  );
  const { isPending, create } = useCreateTranslation(source, language);
  const { body } = translationMissingVariants();
  const name = tLanguage(language);
  const { title: titleKey, description: descriptionKey } = COPY_KEYS[state];
  const canCreate = state === TRANSLATION_STATE.MISSING && !archivedAt;

  return (
    <PageStack>
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <PageHeader title={title} actions={<LanguageSwitcher />} />
      {archivedAt ? (
        <ArchivedTenantNotice archivedAt={archivedAt} />
      ) : (
        <KeptLanguageNotice />
      )}
      <Card>
        <Card.Header
          title={t(titleKey, { language: name })}
          supportingText={t(descriptionKey, { language: name })}
        />
        {canCreate && (
          <Card.Body className={body()}>
            <Button
              variant={BUTTON_VARIANT.PRIMARY}
              isPending={isPending}
              pendingLabel={tList('creating')}
              onClick={create}
            >
              {t('createVersion', { language: name })}
            </Button>
            <Text variant="hint">
              {t('createHint', { source: tLanguage(source.language) })}
            </Text>
          </Card.Body>
        )}
        {state === TRANSLATION_STATE.IN_TRASH && (
          <Card.Body>
            <TextLink href={trashHref}>{t('openTrash')}</TextLink>
          </Card.Body>
        )}
      </Card>
    </PageStack>
  );
};
