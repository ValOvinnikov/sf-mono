'use client';

import { MEDIA_ASSET_CHANGE } from '@platform/constants/media';
import { updateAssetAltTextAction } from '@platform/server/content/media/update-asset-alt-text-action';
import { updateAssetFocalPointAction } from '@platform/server/content/media/update-asset-focal-point-action';
import type { IWithChildren } from '@shinefold/config/react';
import type {
  TMaybeUndefined,
  TPartialByLocale,
} from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { createContext, useContext } from 'react';

import { useAssetAutosave } from './use-asset-autosave';

type TAssetChanges = {
  [MEDIA_ASSET_CHANGE.FOCAL_POINT]: TFocalPoint;
  [MEDIA_ASSET_CHANGE.ALT_TEXT]: TPartialByLocale<string>;
};

type TAssetAutosave = ReturnType<typeof useAssetAutosave<TAssetChanges>>;

const AssetAutosaveContext =
  createContext<TMaybeUndefined<TAssetAutosave>>(undefined);

export type TAssetAutosaveProviderProps = IWithChildren & {
  tenantId: string;
  assetId: string;
};

export const AssetAutosaveProvider = ({
  tenantId,
  assetId,
  children,
}: TAssetAutosaveProviderProps) => {
  const autosave = useAssetAutosave<TAssetChanges>({
    [MEDIA_ASSET_CHANGE.FOCAL_POINT]: (focalPoint) =>
      updateAssetFocalPointAction(tenantId, assetId, focalPoint),
    [MEDIA_ASSET_CHANGE.ALT_TEXT]: (altText) =>
      updateAssetAltTextAction(tenantId, assetId, altText),
  });

  return (
    <AssetAutosaveContext.Provider value={autosave}>
      {children}
    </AssetAutosaveContext.Provider>
  );
};

export const useAssetAutosaveContext = (): TAssetAutosave => {
  const context = useContext(AssetAutosaveContext);
  if (!context) {
    throw new Error(
      'useAssetAutosaveContext must be used within an AssetAutosaveProvider',
    );
  }
  return context;
};
