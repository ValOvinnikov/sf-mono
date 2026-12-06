'use client';

import {
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { OwnerOnlyNotice } from '@platform/components/features/content-editor/owner-only-notice/owner-only-notice';
import { ModulePanel } from '@platform/components/features/content-editor/page-editor-view/components/page-editor-cards/components/hero-and-sections-card/components/module-panel/module-panel';
import type { TModulePages } from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { TemplateHeroField } from '@platform/components/features/content-editor/template-editor-view/components/template-hero-field/template-hero-field';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import type { TTemplateKindType } from '@platform/constants/template-kinds';
import {
  MODULES_FIELD,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { heroAndSectionsFieldsVariants } from './hero-and-sections-fields-variants';
import { useFollowPageTitle } from './use-follow-page-title';
import { useOpenTemplateSection } from './use-open-template-section';

export type THeroAndSectionsPanel = {
  slot: TMaybeNull<HTMLElement>;
  revealPath: TMaybeUndefined<TContentPath>;
  modulePages: TModulePages;
  onShownChange: (isShown: boolean) => void;
};

type THeroAndSectionsFieldsProps = {
  kind: TTemplateKindType;
  panel: THeroAndSectionsPanel;
  pageTitle: TMaybeUndefined<string>;
  isOnlyThisPage: boolean;
};

export const HeroAndSectionsFields = ({
  kind,
  panel: { slot, revealPath, modulePages, onShownChange },
  pageTitle,
  isOnlyThisPage,
}: THeroAndSectionsFieldsProps) => {
  const { kindPlural } = useTemplateKindCopy(kind);
  const { document } = useContentDocumentForm();
  const { section, close, isRemovable, remove } = useOpenTemplateSection();
  const isShown = Boolean(slot && section);
  useFollowPageTitle(pageTitle, isOnlyThisPage);

  useEffect(() => {
    onShownChange(isShown);
    return () => onShownChange(false);
  }, [isShown, onShownChange]);

  return (
    <div className={heroAndSectionsFieldsVariants()}>
      <OwnerOnlyNotice type={document._type} />
      <TemplateHeroField kindPlural={kindPlural} />
      <ContentField path={[MODULES_FIELD]} />
      {slot &&
        section &&
        createPortal(
          <ModulePanel
            section={section}
            pages={modulePages[section.id] ?? []}
            revealPath={revealPath}
            onRemove={isRemovable ? () => void remove() : undefined}
            onDone={close}
          />,
          slot,
        )}
    </div>
  );
};
