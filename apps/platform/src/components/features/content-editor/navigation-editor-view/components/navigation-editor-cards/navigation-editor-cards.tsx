'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import {
  HeaderActionField,
  MenuItemsField,
} from '@platform/components/features/content-editor/fields/menu-links';
import { Card } from '@platform/components/shared/card';
import {
  BRAND_TAGLINE_FIELD,
  BRAND_TAGLINE_ITEMS_FIELD,
  BRAND_TAGLINE_SEPARATOR_FIELD,
  LANGUAGE_SWITCHER_FIELD,
} from '@platform/utils/menu-items/navigation-fields';
import { useTranslations } from 'next-intl';

import { navigationEditorCardsVariants } from './navigation-editor-cards-variants';

export const NavigationEditorCards = () => {
  const t = useTranslations('navigationEditor');

  return (
    <div className={navigationEditorCardsVariants()}>
      <Card>
        <Card.Header title={t('menu')} />
        <Card.Body>
          <MenuItemsField />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header
          title={t('brandLine')}
          supportingText={t('brandLineNote')}
        />
        <Card.Body>
          <ContentField
            path={[BRAND_TAGLINE_FIELD, BRAND_TAGLINE_ITEMS_FIELD]}
          />
          <ContentField
            path={[BRAND_TAGLINE_FIELD, BRAND_TAGLINE_SEPARATOR_FIELD]}
          />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t('headerCard')} />
        <Card.Body>
          <HeaderActionField />
          <ContentField path={[LANGUAGE_SWITCHER_FIELD]} />
        </Card.Body>
      </Card>
    </div>
  );
};
