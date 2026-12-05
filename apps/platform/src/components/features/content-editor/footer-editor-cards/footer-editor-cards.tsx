'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import {
  FinePrintField,
  LinkGroupsField,
  SocialProfilesField,
} from '@platform/components/features/content-editor/fields/menu-links';
import { Card } from '@platform/components/shared/card';
import {
  FOOTER_ABOUT_FIELDS,
  FOOTER_SWITCH_FIELDS,
} from '@platform/utils/menu-items/footer-fields';
import { useTranslations } from 'next-intl';

export const FooterEditorCards = () => {
  const t = useTranslations('footerEditor');

  return (
    <>
      <Card>
        <Card.Header title={t('linkGroups')} />
        <Card.Body>
          <LinkGroupsField />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t('socialProfiles')} />
        <Card.Body>
          <SocialProfilesField />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t('smallPrint')} />
        <Card.Body>
          <FinePrintField />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t('about')} />
        <Card.Body>
          {[...FOOTER_ABOUT_FIELDS, ...FOOTER_SWITCH_FIELDS].map((name) => (
            <ContentField key={name} path={[name]} />
          ))}
        </Card.Body>
      </Card>
    </>
  );
};
