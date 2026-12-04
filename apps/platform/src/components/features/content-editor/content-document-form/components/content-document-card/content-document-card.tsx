'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form/use-reveal-open';
import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { contentDocumentCardVariants } from './content-document-card-variants';

type TContentDocumentCardProps = {
  title: string;
  fieldNames: readonly string[];
  notes?: Readonly<Record<string, string>>;
  isCollapsible?: boolean;
};

export const ContentDocumentCard = ({
  title,
  fieldNames,
  notes,
  isCollapsible = false,
}: TContentDocumentCardProps) => {
  const t = useTranslations('contentDocumentForm');
  const bodyId = useId();
  const [isOpen, setIsOpen] = useState(!isCollapsible);
  useRevealOpen(([name]) => {
    if (fieldNames.some((fieldName) => fieldName === name)) setIsOpen(true);
  });

  return (
    <Card>
      <Card.Header
        title={title}
        actions={
          isCollapsible && (
            <Button
              variant={BUTTON_VARIANT.GHOST}
              size={SIZE.XS}
              aria-expanded={isOpen}
              aria-controls={bodyId}
              aria-label={t(isOpen ? 'hideSection' : 'showSection', { title })}
              onClick={() => setIsOpen((current) => !current)}
            >
              {isOpen ? t('hide') : t('show')}
            </Button>
          )
        }
      />
      <div id={bodyId} hidden={!isOpen}>
        <Card.Body className={contentDocumentCardVariants()}>
          {fieldNames.map((name) => (
            <ContentField key={name} path={[name]} notes={notes} />
          ))}
        </Card.Body>
      </div>
    </Card>
  );
};
