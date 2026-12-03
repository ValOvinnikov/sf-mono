import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { Card } from '@platform/components/shared/card';
import { LinkButton } from '@platform/components/shared/link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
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
            variant={BUTTON_VARIANT.SECONDARY}
            size={SIZE.SM}
          >
            {t('openGuide')}
          </LinkButton>
        }
      />
    </Card>
  );
};
