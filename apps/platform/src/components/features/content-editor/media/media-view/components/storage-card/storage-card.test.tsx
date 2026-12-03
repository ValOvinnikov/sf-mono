import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES,
  MOCK_MEDIA_STORAGE_NEAR_BYTES,
  MOCK_STORAGE_NOTE_ID,
  mockMediaStorage,
} from '@platform/testing/media/storage';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { toUsageSummary } from '@platform/utils/usage-summary/usage-summary';

import { StorageCard } from './storage-card';

const t = makeEnTranslator('contentEditor.media.storage');
const SEE_PLANS = t('seePlans');

const renderWithUsed = (usedBytes: number, canUpgrade = true) => {
  const storage = mockMediaStorage({ usedBytes });

  return customRender(StorageCard, {
    storage,
    summary: toUsageSummary({
      used: storage.usedBytes,
      allowance: storage.allowanceBytes,
    }),
    canUpgrade,
    noteId: MOCK_STORAGE_NOTE_ID,
  })();
};

describe(`<${StorageCard.name}/>`, () => {
  describe('with room left', () => {
    beforeEach(() => {
      renderWithUsed(mockMediaStorage().usedBytes);
    });

    it('shows the storage used of the allowance on a meter named Storage', () => {
      const { usedBytes } = mockMediaStorage();
      const value = screen.getByText(
        t('value', {
          used: formatByteSize(usedBytes),
          allowance: formatByteSize(MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES),
        }),
      );
      const meter = screen.getByRole('meter', { name: t('title') });

      expect(value).toBeVisible();
      expect(meter).toHaveAttribute(ARIA_ATTRIBUTE.VALUENOW, String(usedBytes));
    });

    it('offers no plans', () => {
      const seePlans = screen.queryByRole('link', { name: SEE_PLANS });

      expect(seePlans).not.toBeInTheDocument();
    });
  });

  it('warns near the allowance and offers the owner the plans', () => {
    renderWithUsed(MOCK_MEDIA_STORAGE_NEAR_BYTES);

    const note = screen.getByText(t('nearlyFull'));
    const seePlans = screen.getByRole('link', { name: SEE_PLANS });

    expect(note).toBeVisible();
    expect(seePlans).toBeVisible();
  });

  it('says storage is full at the allowance, under the id uploads point to', () => {
    renderWithUsed(MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES);

    const note = screen.getByText(t('full'));

    expect(note).toHaveAttribute('id', MOCK_STORAGE_NOTE_ID);
  });

  it('offers no plans to whoever cannot upgrade', () => {
    renderWithUsed(MOCK_MEDIA_STORAGE_ALLOWANCE_BYTES, false);

    const seePlans = screen.queryByRole('link', { name: SEE_PLANS });

    expect(seePlans).not.toBeInTheDocument();
  });
});
