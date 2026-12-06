import { withLocalStorage } from '@platform/utils/local-storage/local-storage';
import type { TMaybeNull } from '@shinefold/config/types';
import { isNull, isPlainObject, isString } from '@shinefold/utils/primitives';

export type TSettingsDraftKey = {
  tenantId: string;
  page: string;
  language?: string;
};

export type TStoredSettingsDraft = {
  values: unknown;
  baseline: unknown;
  takenAt: string;
};

const STORAGE_PREFIX = 'platform.settings-draft.v1';

export const settingsDraftStorageKey = ({
  tenantId,
  page,
  language = '',
}: TSettingsDraftKey): string =>
  [STORAGE_PREFIX, tenantId, page, language].join(':');

const isStoredSettingsDraft = (value: unknown): value is TStoredSettingsDraft =>
  isPlainObject(value) &&
  'values' in value &&
  'baseline' in value &&
  'takenAt' in value &&
  isString(value.takenAt) &&
  !Number.isNaN(Date.parse(value.takenAt));

export const readSettingsDraft = (
  storageKey: string,
): TMaybeNull<TStoredSettingsDraft> =>
  withLocalStorage(null, (storage) => {
    const raw = storage.getItem(storageKey);
    if (isNull(raw)) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStoredSettingsDraft(parsed) ? parsed : null;
  });

export const writeSettingsDraft = (
  storageKey: string,
  draft: TStoredSettingsDraft,
): void =>
  withLocalStorage(undefined, (storage) =>
    storage.setItem(storageKey, JSON.stringify(draft)),
  );

export const clearSettingsDraft = (storageKey: string): void =>
  withLocalStorage(undefined, (storage) => storage.removeItem(storageKey));
