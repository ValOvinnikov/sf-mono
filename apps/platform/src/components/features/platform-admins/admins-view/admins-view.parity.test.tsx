import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MIN_PHONE_CONTROL_HEIGHT_PX } from '@platform/testing/parity/control-heights';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import {
  isScrolledSideways,
  rowWithText,
} from '@platform/testing/parity/table-row';
import {
  MOCK_INVITED_ADMIN_EMAIL,
  MOCK_LISTED_ADMIN_EMAIL,
  MOCK_LISTED_ADMIN_NAME,
  mockAdminInviteTableRow,
  mockPlatformAdminRow,
} from '@platform/testing/platform-admins/fixtures';
import { page } from 'vitest/browser';

import { AdminsView } from './admins-view';

const MOCK_ADMINS_TITLE = makeEnTranslator('adminsTable')('title');
const MOCK_INVITES_TITLE = makeEnTranslator('adminInvitesTable')('title');
const MOCK_REMOVE = makeEnTranslator('removeAdminControl')('triggerAriaLabel', {
  name: MOCK_LISTED_ADMIN_NAME,
});
const MOCK_RESEND = makeEnTranslator('resendAdminInviteControl')(
  'triggerAriaLabel',
  { email: MOCK_INVITED_ADMIN_EMAIL },
);
const MOCK_CANCEL = makeEnTranslator('cancelAdminInviteControl')(
  'triggerAriaLabel',
  { email: MOCK_INVITED_ADMIN_EMAIL },
);

const renderAdmins = (device: TPreviewDevice) =>
  renderScreen(
    <AdminsView
      admins={[mockPlatformAdminRow()]}
      invites={[mockAdminInviteTableRow()]}
    />,
    device,
  );

const cellWith = (rowText: string, text: string) =>
  boxOf(rowWithText(rowText).getByRole('cell').filter({ hasText: text }));

const boxOfButton = (name: string) => boxOf(page.getByRole('button', { name }));

const boxesOfAdmin = () => ({
  name: cellWith(MOCK_LISTED_ADMIN_NAME, MOCK_LISTED_ADMIN_NAME),
  email: cellWith(MOCK_LISTED_ADMIN_NAME, MOCK_LISTED_ADMIN_EMAIL),
  remove: boxOfButton(MOCK_REMOVE),
});

const boxesOfInvite = () => ({
  email: cellWith(MOCK_INVITED_ADMIN_EMAIL, MOCK_INVITED_ADMIN_EMAIL),
  invited: boxOf(rowWithText(MOCK_INVITED_ADMIN_EMAIL).getByRole('time')),
  resend: boxOfButton(MOCK_RESEND),
  cancel: boxOfButton(MOCK_CANCEL),
});

describe(`<${AdminsView.name}/> in a browser`, () => {
  describe('on a phone', () => {
    beforeEach(async () => {
      await renderAdmins(PREVIEW_DEVICE.PHONE);
    });

    it("puts Remove beside an admin's name and their email below", async () => {
      const { name, email, remove } = boxesOfAdmin();

      expect(isOnOneLine(name, remove)).toBe(true);
      expect(remove.left).toBeGreaterThan(name.left);
      expect(email.top).toBeGreaterThanOrEqual(remove.bottom);
      expect(isScrolledSideways(MOCK_ADMINS_TITLE)).toBe(false);
      await page.screenshot();
    });

    it("gives an invite's Resend and Cancel a 44px line below its email", () => {
      const { email, invited, resend, cancel } = boxesOfInvite();

      expect(invited.top).toBeGreaterThanOrEqual(email.bottom);
      expect(resend.top).toBeGreaterThanOrEqual(invited.bottom);
      expect(isOnOneLine(resend, cancel)).toBe(true);
      expect(resend.height).toBeGreaterThanOrEqual(MIN_PHONE_CONTROL_HEIGHT_PX);
      expect(cancel.height).toBeGreaterThanOrEqual(MIN_PHONE_CONTROL_HEIGHT_PX);
      expect(isScrolledSideways(MOCK_INVITES_TITLE)).toBe(false);
    });
  });

  it('keeps admin and invite rows on one line at the desktop width', async () => {
    await renderAdmins(PREVIEW_DEVICE.DESKTOP);

    const admin = boxesOfAdmin();
    const invite = boxesOfInvite();

    expect(isOnOneLine(admin.name, admin.email)).toBe(true);
    expect(isOnOneLine(admin.name, admin.remove)).toBe(true);
    expect(
      [invite.invited, invite.resend, invite.cancel].every((cell) =>
        isOnOneLine(invite.email, cell),
      ),
    ).toBe(true);
    await page.screenshot();
  });
});
