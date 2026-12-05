import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { updateAiAssistanceModeAction } from '@platform/server/settings-features/update-ai-assistance-mode-action';
import { updateFeaturesAction } from '@platform/server/settings-features/update-features-action';
import { screen } from '@platform/testing/custom-render';
import { SAVING } from '@platform/testing/render-in-settings-form';
import {
  CONTACT_FORM_LABEL,
  prepareFeaturesSettings,
  saveFeaturesSettings,
  setupFeaturesSettings as setup,
} from '@platform/testing/settings-features/features-settings-setup';
import {
  MOCK_AI_ASSISTS_ALLOWANCE,
  MOCK_AI_ASSISTS_USED,
  MOCK_PLANS_HREF,
} from '@platform/testing/settings-features/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  AI_ASSISTANCE_MODE,
  type TAiAssistanceMode,
} from '@shinefold/config/constants';
import type { UserEvent } from '@testing-library/user-event';

import { FeaturesSettings } from './features-settings';

vi.mock('@platform/server/settings-features/update-features-action');

vi.mock('@platform/server/entitlement-grants/grant-entitlement-action');

vi.mock('@platform/server/settings-features/update-ai-assistance-mode-action');

vi.mock('@platform/server/settings-features/update-analytics-action');

const { alertError, alertSuccess } = messages.featuresSettings;
const { modeLabel, plansLink } = messages.featuresSettings.aiAssistance;

const modeOption = (mode: TAiAssistanceMode) =>
  screen.getByRole('radio', { name: modeLabel[mode] });

describe(`<${FeaturesSettings.name}/> AI assistance card`, () => {
  let user: UserEvent;

  beforeEach(() => {
    ({ user } = prepareFeaturesSettings());
  });

  describe('on a live site', () => {
    beforeEach(() => {
      setup();
    });

    it('selects the saved mode', () => {
      const onRequest = modeOption(AI_ASSISTANCE_MODE.ON_REQUEST);

      expect(onRequest).toBeChecked();
    });

    it('saves a newly chosen mode alone', async () => {
      const off = modeOption(AI_ASSISTANCE_MODE.OFF);

      await user.click(off);
      await saveFeaturesSettings(user);
      const saved = await screen.findByText(alertSuccess);

      expect(saved).toBeInTheDocument();
      expect(updateAiAssistanceModeAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        AI_ASSISTANCE_MODE.OFF,
      );
      expect(updateFeaturesAction).not.toHaveBeenCalled();
    });

    describe('when the mode cannot be stored', () => {
      beforeEach(() => {
        vi.mocked(updateAiAssistanceModeAction).mockResolvedValueOnce({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
        });
      });

      it('says the save failed', async () => {
        const automatic = modeOption(AI_ASSISTANCE_MODE.AUTOMATIC);

        await user.click(automatic);
        await saveFeaturesSettings(user);
        const failed = await screen.findByText(alertError);

        expect(failed).toBeInTheDocument();
      });

      it('saves only the mode on the next save once the toggles saved', async () => {
        const contactForm = screen.getByRole('switch', {
          name: CONTACT_FORM_LABEL,
        });
        const automatic = modeOption(AI_ASSISTANCE_MODE.AUTOMATIC);

        await user.click(contactForm);
        await user.click(automatic);
        await saveFeaturesSettings(user);
        await screen.findByText(alertError);
        await saveFeaturesSettings(user);
        const saved = await screen.findByText(alertSuccess);

        expect(saved).toBeInTheDocument();
        expect(updateFeaturesAction).toHaveBeenCalledOnce();
        expect(updateAiAssistanceModeAction).toHaveBeenLastCalledWith(
          MOCK_TENANT_ID,
          AI_ASSISTANCE_MODE.AUTOMATIC,
        );
      });
    });

    it("shows this month's assists on a meter", () => {
      const meter = screen.getByRole('meter');

      expect(meter).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUENOW,
        String(MOCK_AI_ASSISTS_USED),
      );
      expect(meter).toHaveAttribute(
        ARIA_ATTRIBUTE.VALUEMAX,
        String(MOCK_AI_ASSISTS_ALLOWANCE),
      );
    });

    it('links to the plans', () => {
      const plans = screen.getByRole('link', { name: plansLink });

      expect(plans).toHaveAttribute('href', MOCK_PLANS_HREF);
    });

    it('locks the modes while the save is in flight', async () => {
      vi.mocked(updateAiAssistanceModeAction).mockImplementationOnce(
        () => new Promise(() => {}),
      );
      const off = modeOption(AI_ASSISTANCE_MODE.OFF);

      await user.click(off);
      await saveFeaturesSettings(user);
      await screen.findByRole('button', { name: SAVING });

      const automatic = modeOption(AI_ASSISTANCE_MODE.AUTOMATIC);
      await user.click(automatic);

      expect(automatic).not.toBeChecked();
      expect(off).toBeChecked();
    });
  });

  describe('on an archived site', () => {
    beforeEach(() => {
      setup({ archivedAt: MOCK_ARCHIVED_AT });
    });

    it('keeps the saved mode when another is clicked', async () => {
      const off = modeOption(AI_ASSISTANCE_MODE.OFF);
      await user.click(off);

      expect(off).not.toBeChecked();
      expect(modeOption(AI_ASSISTANCE_MODE.ON_REQUEST)).toBeChecked();
    });
  });
});
