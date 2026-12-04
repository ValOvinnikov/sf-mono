'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { AddressLine } from '@platform/components/features/content-editor/post-editor-view/components/writing-card/components/address-line/address-line';
import { HeadingTextField } from '@platform/components/features/content-editor/post-editor-view/components/writing-card/components/heading-text-field/heading-text-field';
import { Card } from '@platform/components/shared/card';
import { POST_FIELD } from '@platform/constants/post-editor';
import { useTranslations } from 'next-intl';

import { writingCardVariants } from './writing-card-variants';

export const WritingCard = () => {
  const t = useTranslations('postEditor');
  const { root, body } = writingCardVariants();

  return (
    <Card className={root()}>
      <Card.Body className={body()}>
        <HeadingTextField
          name={POST_FIELD.HEADING}
          label={t('titleLabel')}
          isTitle={true}
        />
        <HeadingTextField
          name={POST_FIELD.SUPPORTING_TEXT}
          label={t('introduction')}
          placeholder={t('introductionPlaceholder')}
        />
        <AddressLine />
        <ContentField path={[POST_FIELD.CONTENT]} />
      </Card.Body>
    </Card>
  );
};
