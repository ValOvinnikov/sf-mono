import { Card } from '@platform/components/shared/card';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import type { TContentSection } from '@platform/constants/content-editor';
import {
  MORE_CONTENT_SECTION_ICONS,
  MORE_CONTENT_SECTIONS,
} from '@platform/constants/content-nav';
import {
  contentSectionDescription,
  contentSectionName,
} from '@platform/utils/content-section-copy/content-section-copy';
import { useTranslations } from 'next-intl';

import { ContentSectionLink } from './components/content-section-link';
import { contentMoreViewVariants } from './content-more-view-variants';

export type TContentMoreViewProps = {
  sectionHref: (section: TContentSection) => string;
};

export const ContentMoreView = ({ sectionHref }: TContentMoreViewProps) => {
  const t = useTranslations('contentEditor');
  const { list, item } = contentMoreViewVariants();

  return (
    <PageStack>
      <PageHeader title={t('moreTitle')} description={t('moreDescription')} />
      <Card>
        <ul role={ARIA_ROLE.LIST} className={list()}>
          {MORE_CONTENT_SECTIONS.map((section) => (
            <li key={section} className={item()}>
              <ContentSectionLink
                href={sectionHref(section)}
                icon={MORE_CONTENT_SECTION_ICONS[section]}
                name={contentSectionName(t, section)}
                description={contentSectionDescription(t, section)}
              />
            </li>
          ))}
        </ul>
      </Card>
    </PageStack>
  );
};
