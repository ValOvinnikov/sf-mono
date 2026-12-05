import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { BYTES_PER_MB } from '@shinefold/config/constants';

import { storageRefusal } from './storage-refusal';

describe(storageRefusal, () => {
  it('says the storage is full once nothing is left', () => {
    expect(storageRefusal(0)).toEqual({ reason: UPLOAD_REFUSAL.STORAGE_FULL });
  });

  it('says how much is left while some space remains', () => {
    expect(storageRefusal(BYTES_PER_MB)).toEqual({
      reason: UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
      values: { left: '1 MB' },
    });
  });
});
