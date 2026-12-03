import type { TMediaUploadPhase } from '@platform/constants/media';
import type { TUploadRefusal } from '@platform/constants/upload';
import { useState } from 'react';

export type TMediaUploadItem = {
  id: string;
  name: string;
  progress: number;
  phase: TMediaUploadPhase;
  refusal?: string;
  refusalReason?: TUploadRefusal;
};

export const useMediaUploadItems = () => {
  const [uploads, setUploads] = useState<TMediaUploadItem[]>([]);

  const addUploads = (items: TMediaUploadItem[]) =>
    setUploads((current) => [...items, ...current]);

  const update = (id: string, patch: Partial<TMediaUploadItem>) =>
    setUploads((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );

  const dismiss = (id: string) =>
    setUploads((current) => current.filter((item) => item.id !== id));

  return { uploads, addUploads, update, dismiss };
};
