import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import messages from '@platform/i18n/messages/en.json';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  MOCK_SUBSCRIBER_EMAIL,
  mockSubscribersPageData,
} from '@platform/testing/subscribers/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config';
import { createTranslator } from 'next-intl';
import { page } from 'vitest/browser';

import { SubscribersList } from './subscribers-list';

const t = createTranslator({
  locale: LOCALE_ISO_CODES.EN,
  messages,
  namespace: 'subscribersPage',
});
const MOCK_CONFIRMED_LABEL = t
  .markup('list.confirmedOn', { date: '', label: (chunks) => chunks })
  .trim();
const MOCK_REMOVE = t('remove.trigger', { email: MOCK_SUBSCRIBER_EMAIL });

const renderList = (device: TPreviewDevice) =>
  renderScreen(
    <SubscribersList
      tenantId={MOCK_TENANT_ID}
      data={mockSubscribersPageData()}
    />,
    device,
  );

const subscriberRow = () =>
  page.getByRole('row').filter({ hasText: MOCK_SUBSCRIBER_EMAIL });

const confirmedLabel = () =>
  subscriberRow()
    .getByRole('time')
    .getByText(MOCK_CONFIRMED_LABEL, { exact: true });

const boxesOfRow = () => {
  const row = subscriberRow();
  return {
    email: boxOf(row.getByText(MOCK_SUBSCRIBER_EMAIL, { exact: true })),
    confirmed: boxOf(row.getByRole('time')),
    remove: boxOf(page.getByRole('button', { name: MOCK_REMOVE })),
  };
};

describe(`<${SubscribersList.name}/> in a browser`, () => {
  it('puts Remove beside the email and the confirmed date below on a phone', async () => {
    await renderList(PREVIEW_DEVICE.PHONE);

    const { email, confirmed, remove } = boxesOfRow();

    expect(isOnOneLine(email, remove)).toBe(true);
    expect(remove.left).toBeGreaterThan(email.right);
    expect(confirmed.top).toBeGreaterThanOrEqual(remove.bottom);
    await expect.element(confirmedLabel()).toBeVisible();
    await page.screenshot();
  });

  it('keeps a row on one line at the desktop width', async () => {
    await renderList(PREVIEW_DEVICE.DESKTOP);

    const { email, confirmed, remove } = boxesOfRow();

    expect(isOnOneLine(email, confirmed)).toBe(true);
    expect(isOnOneLine(email, remove)).toBe(true);
    await expect.element(confirmedLabel()).not.toBeVisible();
    await page.screenshot();
  });
});
