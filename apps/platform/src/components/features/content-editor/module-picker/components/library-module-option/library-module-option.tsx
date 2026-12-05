'use client';

import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { RadioRowOption } from '@platform/components/shared/radio-row-option';
import { MODULE_TYPE_GLYPH_SIZE } from '@platform/constants/module-type-glyph';
import type { TLibraryModule } from '@platform/server/content/list-library-modules-action';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import type { Ref } from 'react';

type TLibraryModuleOptionProps = {
  libraryModule: TLibraryModule;
  lockReason: TMaybeUndefined<string>;
  isSelected: boolean;
  ref: Ref<TMaybeNull<HTMLButtonElement>>;
};

export const LibraryModuleOption = ({
  libraryModule,
  lockReason,
  isSelected,
  ref,
}: TLibraryModuleOptionProps) => {
  const t = useTranslations('modulePicker');
  const tSections = useTranslations('moduleSectionsField');
  const { kindOf, titleOf } = useReferenceCopy();
  const { id, type, languages, missingLanguages, useCount } = libraryModule;

  return (
    <RadioRowOption
      ref={ref}
      value={id}
      label={titleOf(libraryModule)}
      description={{
        lockReason,
        detail: (
          <>
            <span>{kindOf(type)}</span>
            <span>
              <ContentLanguages
                languages={languages}
                missingLanguages={missingLanguages}
              />
            </span>
            <span>
              {useCount > 0
                ? tSections('usedOn', { count: useCount })
                : t('notUsed')}
            </span>
          </>
        ),
      }}
      glyph={<ModuleTypeGlyph type={type} size={MODULE_TYPE_GLYPH_SIZE.ROW} />}
      isSelected={isSelected}
    />
  );
};
