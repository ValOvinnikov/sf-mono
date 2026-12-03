import { KeptLanguageNotice } from '@platform/components/features/content-editor/kept-language-notice';
import { LanguageSwitcher } from '@platform/components/features/content-editor/language-switcher';
import { PageHeader } from '@platform/components/shared/page-header';
import type { TContentSection } from '@platform/constants/content-editor';
import {
  contentSectionDescription,
  contentSectionName,
} from '@platform/utils/content-section-copy/content-section-copy';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

export type TContentListHeaderProps = {
  section: TContentSection;
  actions?: ReactNode;
  hasLanguageSwitcher?: boolean;
};

export const ContentListHeader = ({
  section,
  actions,
  hasLanguageSwitcher = true,
}: TContentListHeaderProps) => {
  const t = useTranslations('contentEditor');

  return (
    <>
      <PageHeader
        title={contentSectionName(t, section)}
        description={contentSectionDescription(t, section)}
        actions={
          hasLanguageSwitcher ? (
            <>
              <LanguageSwitcher />
              {actions}
            </>
          ) : (
            actions
          )
        }
      />
      <KeptLanguageNotice />
    </>
  );
};
