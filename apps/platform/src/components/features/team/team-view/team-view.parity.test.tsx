import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { boxOf, isOnOneLine } from '@platform/testing/parity/element-box';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { MOCK_MEMBER_EMAIL } from '@platform/testing/team/fixtures';
import {
  MOCK_INVITEE_EMAIL,
  mockTeamInviteRow,
  mockTeamMemberRow,
  mockTeamOwnerRow,
  mockTeamViewModel,
} from '@platform/testing/team/team-view';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { TENANT_PLAN } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { page } from 'vitest/browser';

import { TeamView } from './team-view';

const t = makeEnTranslator('teamPage');
const MOCK_EDITOR_ROLE = makeEnTranslator('roleLabel')(MEMBERSHIP_ROLE.EDITOR);
const MOCK_INVITE_NOTE = t('invites.studioAccess');
const MOCK_REMOVE = t('remove.triggerAriaLabel', { email: MOCK_MEMBER_EMAIL });
const MOCK_CANCEL = t('cancelInvite.triggerAriaLabel', {
  email: MOCK_INVITEE_EMAIL,
});

const renderTeam = (device: TPreviewDevice) =>
  renderScreen(
    <TeamView
      tenantId={MOCK_TENANT_ID}
      plan={TENANT_PLAN.GROWTH}
      canUpgrade={false}
      team={mockTeamViewModel({
        hasEditor: true,
        members: [mockTeamOwnerRow(), mockTeamMemberRow()],
        invites: [mockTeamInviteRow()],
      })}
    />,
    device,
  );

const rowOf = (email: string) =>
  page.getByRole('row').filter({ hasText: email });

const cellOf = (email: string, text: string) =>
  boxOf(rowOf(email).getByRole('cell').filter({ hasText: text }));

const boxOfText = (email: string, text: string) =>
  boxOf(rowOf(email).getByText(text, { exact: true }));

const boxOfButton = (name: string) => boxOf(page.getByRole('button', { name }));

describe(`<${TeamView.name}/> in a browser`, () => {
  describe('on a phone', () => {
    beforeEach(async () => {
      await renderTeam(PREVIEW_DEVICE.PHONE);
    });

    it('puts Remove beside a member and their role below', async () => {
      const email = boxOfText(MOCK_MEMBER_EMAIL, MOCK_MEMBER_EMAIL);
      const remove = boxOfButton(MOCK_REMOVE);
      const role = cellOf(MOCK_MEMBER_EMAIL, MOCK_EDITOR_ROLE);

      expect(isOnOneLine(email, remove)).toBe(true);
      expect(remove.left).toBeGreaterThan(email.right);
      expect(role.top).toBeGreaterThanOrEqual(remove.bottom);
      await page.screenshot();
    });

    it('puts Cancel beside an invitee and the role and note below', async () => {
      const email = boxOfText(MOCK_INVITEE_EMAIL, MOCK_INVITEE_EMAIL);
      const cancel = boxOfButton(MOCK_CANCEL);
      const role = cellOf(MOCK_INVITEE_EMAIL, MOCK_EDITOR_ROLE);
      const note = boxOfText(MOCK_INVITEE_EMAIL, MOCK_INVITE_NOTE);

      expect(isOnOneLine(email, cancel)).toBe(true);
      expect(cancel.left).toBeGreaterThan(email.right);
      expect(role.top).toBeGreaterThanOrEqual(cancel.bottom);
      expect(isOnOneLine(role, note)).toBe(true);
      expect(note.left).toBeGreaterThan(role.right);
    });
  });

  it('keeps member and invite rows on one line at the desktop width', async () => {
    await renderTeam(PREVIEW_DEVICE.DESKTOP);

    const member = boxOfText(MOCK_MEMBER_EMAIL, MOCK_MEMBER_EMAIL);
    const invite = boxOfText(MOCK_INVITEE_EMAIL, MOCK_INVITEE_EMAIL);

    expect(
      isOnOneLine(member, cellOf(MOCK_MEMBER_EMAIL, MOCK_EDITOR_ROLE)),
    ).toBe(true);
    expect(isOnOneLine(member, boxOfButton(MOCK_REMOVE))).toBe(true);
    expect(
      isOnOneLine(invite, boxOfText(MOCK_INVITEE_EMAIL, MOCK_INVITE_NOTE)),
    ).toBe(true);
    expect(isOnOneLine(invite, boxOfButton(MOCK_CANCEL))).toBe(true);
    await page.screenshot();
  });
});
