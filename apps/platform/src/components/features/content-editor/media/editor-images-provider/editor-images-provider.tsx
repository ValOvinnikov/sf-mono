'use client';

import type { TListMediaResult } from '@platform/server/content/media/list-media-action';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext, useState } from 'react';

import {
  type TFieldImageState,
  useFieldImageLookup,
} from './use-field-image-lookup';

export type TMediaPickerListing = {
  query: TMediaListQuery;
  result: TListMediaResult;
};

type TEditorImagesContext = {
  tenantId: string;
  imageOf: (assetId: string) => TFieldImageState;
  rememberImage: (image: TMediaTile) => void;
  retryLookup: () => void;
  pickerListing: TMaybeUndefined<TMediaPickerListing>;
  keepPickerListing: (listing: TMaybeUndefined<TMediaPickerListing>) => void;
};

const EditorImagesContext =
  createContext<TMaybeNull<TEditorImagesContext>>(null);

type TEditorImagesProviderProps = IWithChildren & {
  tenantId: string;
  initialDocument: unknown;
};

export const EditorImagesProvider = ({
  tenantId,
  initialDocument,
  children,
}: TEditorImagesProviderProps) => {
  const lookup = useFieldImageLookup(tenantId, initialDocument);
  const [pickerListing, keepPickerListing] =
    useState<TMaybeUndefined<TMediaPickerListing>>();

  return (
    <EditorImagesContext
      value={{ tenantId, ...lookup, pickerListing, keepPickerListing }}
    >
      {children}
    </EditorImagesContext>
  );
};

export const useEditorImages = (): TEditorImagesContext => {
  const context = useContext(EditorImagesContext);

  if (!context) {
    throw new Error('useEditorImages must be used inside EditorImagesProvider');
  }

  return context;
};
