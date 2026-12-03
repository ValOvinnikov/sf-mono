'use client';

import { useAssetAutosaveContext } from '@platform/components/features/content-editor/media/media-detail-panel/asset-autosave-provider';
import { SaveStatus } from '@platform/components/features/content-editor/save-status';

export const AssetSaveStatus = () => {
  const { state, savedAt, saveNow } = useAssetAutosaveContext();

  return (
    <SaveStatus
      state={state}
      savedAt={savedAt}
      isDraft={false}
      onRetry={saveNow}
    />
  );
};
