'use client';

import { RadioGroup } from '@base-ui/react/radio-group';
import { LibraryModuleOption } from '@platform/components/features/content-editor/module-picker/components/library-module-option/library-module-option';
import type { TLibraryModules } from '@platform/components/features/content-editor/module-picker/use-library-modules';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { ListSearch } from '@platform/components/shared/list-search';
import { Spinner } from '@platform/components/shared/spinner';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TLibraryModule } from '@platform/server/content/list-library-modules-action';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { ALERT_TYPE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { libraryPanelVariants } from './library-panel-variants';

type TLibraryPanelProps = {
  library: TLibraryModules;
  pickedId: TMaybeUndefined<string>;
  onPick: (libraryModule: TLibraryModule) => void;
};

export const LibraryPanel = ({
  library: { modules, hasFailed, retry },
  pickedId,
  onPick,
}: TLibraryPanelProps) => {
  const t = useTranslations('modulePicker');
  const locale = useLocale();
  const { titleOf } = useReferenceCopy();
  const searchId = useId();
  const [search, setSearch] = useState('');
  const { root, status, list } = libraryPanelVariants();

  if (hasFailed) {
    return (
      <Alert
        type={ALERT_TYPE.ERROR}
        description={t('libraryFailed')}
        action={
          <Button variant={BUTTON_VARIANT.SECONDARY} onClick={retry}>
            {t('retry')}
          </Button>
        }
      />
    );
  }

  if (!modules) {
    return (
      <div className={status()}>
        <Spinner label={t('libraryLoading')} />
      </div>
    );
  }

  if (!hasLength(modules)) {
    return <Text variant="meta">{t('libraryEmpty')}</Text>;
  }

  const shown = modules.filter((libraryModule) =>
    matchesTitleSearch(titleOf(libraryModule), search, locale),
  );

  return (
    <div className={root()}>
      <ListSearch
        inputId={searchId}
        label={t('searchLabel')}
        search={search}
        onSearch={setSearch}
      />
      {hasLength(shown) ? (
        <RadioGroup
          aria-label={t('libraryLabel')}
          value={pickedId ?? ''}
          onValueChange={(id) => {
            const picked = shown.find((candidate) => candidate.id === id);
            if (picked) onPick(picked);
          }}
          className={list()}
        >
          {shown.map((libraryModule) => (
            <LibraryModuleOption
              key={libraryModule.id}
              libraryModule={libraryModule}
              isSelected={libraryModule.id === pickedId}
            />
          ))}
        </RadioGroup>
      ) : (
        <Text variant="meta">{t('noMatches', { search })}</Text>
      )}
    </div>
  );
};
