import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';

export type TMediaGridStorage = {
  isStorageFull: boolean;
  storageNoteId: string;
  canUpgrade: boolean;
};

export type TMediaGridUpload = TMediaGridStorage & {
  uploads: TMediaUploadItem[];
  uploadLimitBytes: number;
  onFiles: (files: File[]) => void;
  onChoose: () => void;
  onDismiss: (id: string) => void;
};
