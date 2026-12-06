'use client';

import {
  useContentDocumentForm,
  useRevealOpen,
} from '@platform/components/features/content-editor/content-document-form';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import type { TPageTemplateOption } from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { Card } from '@platform/components/shared/card';
import { TextLink } from '@platform/components/shared/text-link';
import type { TTemplateKindType } from '@platform/constants/template-kinds';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { toContentPathKey } from '@platform/utils/content-path/content-path';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import {
  TEMPLATE_FIELD,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  HeroAndSectionsFields,
  type THeroAndSectionsPanel,
} from './components/hero-and-sections-fields/hero-and-sections-fields';

const TEMPLATE_PATH_KEY = toContentPathKey([TEMPLATE_FIELD]);

type THeroAndSectionsCardProps = {
  template: TPageTemplateOption;
  kind: TTemplateKindType;
  panel: THeroAndSectionsPanel;
};

export const HeroAndSectionsCard = ({
  template: { id, title, otherPageCount, editHref },
  kind,
  panel,
}: THeroAndSectionsCardProps) => {
  const t = useTranslations('pageEditor');
  const untitled = useUntitledContentTitle();
  const { document, language } = useContentDocumentForm();
  const [revealPath, setRevealPath] = useState<TMaybeUndefined<TContentPath>>();
  const name = title ?? untitled(kind);
  const pageTitle = contentDocumentTitle(document, language);
  const [initialPageTitle] = useState(pageTitle);

  useRevealOpen((fieldPath, innerPath) => {
    if (
      toContentPathKey(fieldPath) === TEMPLATE_PATH_KEY &&
      hasLength(innerPath)
    ) {
      setRevealPath(innerPath);
    }
  });

  return (
    <Card>
      <Card.Header
        title={t('heroAndSections')}
        supportingText={
          otherPageCount > 0
            ? t('templateShared', { template: name, count: otherPageCount })
            : t('templateOnlyThisPage', { template: name })
        }
        actions={<TextLink href={editHref}>{t('editTemplate')}</TextLink>}
      />
      <Card.Body>
        <InPlaceDocument
          documentId={id}
          revealPath={revealPath}
          isFocusedOnLoad={false}
          form={
            <HeroAndSectionsFields
              kind={kind}
              panel={panel}
              pageTitle={{ initial: initialPageTitle, current: pageTitle }}
              isOnlyThisPage={otherPageCount === 0}
            />
          }
        />
      </Card.Body>
    </Card>
  );
};
