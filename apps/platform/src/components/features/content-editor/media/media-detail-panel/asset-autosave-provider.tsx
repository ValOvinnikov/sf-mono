'use client';

import { updateAssetFocalPointAction } from '@platform/server/content/media/update-asset-focal-point-action';
import { isOutcomeSuccess } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { createContext, useContext } from 'react';

import { useAssetAutosave } from './use-asset-autosave';

type TAssetAutosave = ReturnType<typeof useAssetAutosave<TFocalPoint>>;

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
  const autosave = useAssetAutosave(async (focalPoint: TFocalPoint) =>
    isOutcomeSuccess(
      await updateAssetFocalPointAction(tenantId, assetId, focalPoint),
    ),
  );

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
