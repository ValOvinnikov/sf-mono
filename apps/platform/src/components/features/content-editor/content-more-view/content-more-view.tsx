import { Card } from '@platform/components/shared/card';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import {
  MORE_CONTENT_SECTIONS,
  type TContentSection,
} from '@platform/constants/content-editor';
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
      <PageHeader title={t('moreTitle')} />
      <Card>
        <ul role="list" className={list()}>
          {MORE_CONTENT_SECTIONS.map((section) => (
            <li key={section} className={item()}>
              <ContentSectionLink
                href={sectionHref(section)}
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
