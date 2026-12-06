'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { InPlaceDocument } from '@platform/components/features/content-editor/fields/in-place-document';
import type { TModuleSection } from '@platform/components/features/content-editor/fields/module-sections-field';
import { BackLink } from '@platform/components/shared/back-link';
import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { Text } from '@platform/components/shared/text';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { SIZE } from '@shinefold/config';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';

import { modulePanelVariants } from './module-panel-variants';

type TModulePanelProps = {
  section: TModuleSection;
  pages: readonly TSharedChangePage[];
  revealPath: TMaybeUndefined<TContentPath>;
  onRemove: TMaybeUndefined<() => void>;
  onDone: () => void;
};

export const ModulePanel = ({
  section: { id, title, kindName, status: storedStatus },
  pages,
  revealPath,
  onRemove,
  onDone,
}: TModulePanelProps) => {
  const t = useTranslations('pageEditor');
  const tSections = useTranslations('moduleSectionsField');
  const format = useFormatter();
  const untitled = useUntitledContentTitle();
  const { statuses } = useEditorDraftSave();
  const status = statuses[id] ?? storedStatus;
  const { root, back, heading, shared, foot } = modulePanelVariants();

  return (
    <div className={root()}>
      <BackLink onClick={onDone} className={back()}>
        {t('heroAndSections')}
      </BackLink>
      <Card>
        <Card.Header
          title={title}
          supportingText={kindName}
          actions={
            <span className={heading()}>
              {status && <ContentStatusBadge status={status} />}
              {hasLength(pages) && (
                <StatusBadge tone={BADGE_TONE.BRAND}>
                  {tSections('usedOn', { count: pages.length })}
                </StatusBadge>
              )}
            </span>
          }
        />
        <Card.Body>
          {hasLength(pages) && (
            <Text variant="supporting" className={shared()}>
              {t('sharedModule', {
                pages: format.list(
                  pages.map((page) => page.title ?? untitled(page.type)),
                ),
              })}
            </Text>
          )}
          <InPlaceDocument documentId={id} revealPath={revealPath} />
          <div className={foot()}>
            {onRemove && (
              <Button
                size={SIZE.SM}
                variant={BUTTON_VARIANT.SECONDARY}
                onClick={onRemove}
              >
                {t('removeFromTemplate')}
              </Button>
            )}
            <Button size={SIZE.SM} onClick={onDone}>
              {t('done')}
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};
