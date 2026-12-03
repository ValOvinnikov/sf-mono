import { Card } from '@platform/components/shared/card';
import { LinkButton } from '@platform/components/shared/link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TGuideCardProps = {
  guide: TPageTreeRow;
  isTop: boolean;
  href: string;
};

export const GuideCard = ({ guide, isTop, href }: TGuideCardProps) => {
  const t = useTranslations('guide');
  const tTree = useTranslations('pageTree');
  const title = usePageTreeTitle()(guide);

  return (
    <Card>
      <Card.Header
        title={tTree('guide')}
        supportingText={t(isTop ? 'topOf' : 'partOf', { title })}
        actions={
          <LinkButton
            href={href}
            buttonStyle={{ variant: BUTTON_VARIANT.SECONDARY, size: SIZE.SM }}
          >
            {t('openGuide')}
          </LinkButton>
        }
      />
    </Card>
  );
};
