'use client';

import {
  ContentDocumentCard,
  ContentDocumentForm,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { ModuleSectionPanelContext } from '@platform/components/features/content-editor/fields/module-sections-field';
import type {
  TModulePages,
  TPageTemplates,
} from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { contentTypeFields } from '@platform/utils/content-type-fields/content-type-fields';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import {
  HEADING_BLOCK_HEADING_FIELD,
  LANDING_SECTION_SETTINGS,
  MODULES_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SEO_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { HeroAndSectionsCard } from './components/hero-and-sections-card/hero-and-sections-card';
import { PageTemplateField } from './components/page-template-field/page-template-field';
import { pageEditorCardsVariants } from './page-editor-cards-variants';
import { useModulePanelAddress } from './use-module-panel-address';

const FIELDS_OUTSIDE_PAGE_CARD: readonly string[] = [
  TEMPLATE_FIELD,
  MODULES_FIELD,
  SEO_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  ...LANDING_SECTION_SETTINGS.map(({ field }) => field),
];

type TPageEditorCardsProps = {
  guideCard?: ReactNode;
  templates: TMaybeUndefined<TPageTemplates>;
  modulePages: TModulePages;
};

export const PageEditorCards = ({
  guideCard,
  templates,
  modulePages,
}: TPageEditorCardsProps) => {
  const t = useTranslations('pageEditor');
  const { document } = useContentDocumentForm();
  const panel = useModulePanelAddress();
  const [panelSlot, setPanelSlot] = useState<TMaybeNull<HTMLDivElement>>(null);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const fieldNames = contentTypeFields(document._type).map(({ name }) => name);
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const template = templates?.options.find(({ id }) => id === templateId);
  const { root, group } = pageEditorCardsVariants();

  if (!fieldNames.includes(TEMPLATE_FIELD)) {
    return <ContentDocumentForm />;
  }

  return (
    <ModuleSectionPanelContext value={panel}>
      <div className={root()}>
        <div ref={setPanelSlot} className={group()} />
        <div hidden={isPanelOpen} className={group()}>
          <ContentDocumentCard
            title={t('pageCard')}
            fieldNames={fieldNames.filter(
              (name) => !FIELDS_OUTSIDE_PAGE_CARD.includes(name),
            )}
            notes={{
              [TITLE_FIELD]: t('titleHint'),
              ...(template?.hasHero && {
                [HEADING_BLOCK_HEADING_FIELD]: t('headingCoveredByHero'),
              }),
            }}
          >
            {templates && <PageTemplateField templates={templates} />}
          </ContentDocumentCard>
          {guideCard}
        </div>
        {templates && template && (
          <div hidden={isPanelOpen} className={group()}>
            <HeroAndSectionsCard
              key={template.id}
              template={template}
              kind={templates.type}
              panel={{
                slot: panelSlot,
                onShownChange: setPanelOpen,
                revealPath: panel.revealPath,
                modulePages,
              }}
            />
          </div>
        )}
        <div hidden={isPanelOpen} className={group()}>
          <ContentDocumentCard
            title={t('searchAndSharing')}
            fieldNames={[SEO_FIELD]}
            isCollapsible={true}
          />
        </div>
      </div>
    </ModuleSectionPanelContext>
  );
};
