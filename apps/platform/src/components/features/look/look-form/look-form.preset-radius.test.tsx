import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { LOOK_ROW } from '@platform/constants/look-row';
import messages from '@platform/i18n/messages/en.json';
import { screen } from '@platform/testing/custom-render';
import {
  COMPACT,
  EXTRA_LARGE,
  presetValueButtonName,
} from '@platform/testing/look/look-form-fixtures';
import {
  chooseEditorial,
  openLookRow,
} from '@platform/testing/look/look-form-interactions';
import { setupLookForm } from '@platform/testing/look/look-form-setup';
import { defaultLookFormValues } from '@platform/utils/default-look-values/default-look-values';
import { RADIUS_SCALE } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { LookForm } from './look-form';

vi.mock('@platform/server/site-config/update-look-action');

vi.mock('@platform/server/site-config/upload-brand-asset-action');

vi.mock('@platform/server/site-config/clear-brand-asset-action');

const { lookForm: LOOK_FORM } = messages;

describe(`<${LookForm.name}/> Use preset value after choosing a preset over a customised radius`, () => {
  let user: UserEvent;

  beforeEach(async () => {
    user = userEvent.setup();
    setupLookForm({
      initialValues: {
        ...defaultLookFormValues(),
        radiusScale: RADIUS_SCALE.XL,
      },
    });
    await chooseEditorial(user);
    await openLookRow(user, LOOK_ROW.SHAPE);
  });

  it('keeps the customised radius and takes the density the owner left alone', () => {
    const extraLargeButton = screen.getByRole('button', {
      name: EXTRA_LARGE,
    });
    const compactButton = screen.getByRole('button', { name: COMPACT });

    expect(extraLargeButton).toHaveAttribute(
      ARIA_ATTRIBUTE.PRESSED,
      String(true),
    );
    expect(compactButton).toHaveAttribute(ARIA_ATTRIBUTE.PRESSED, String(true));
  });

  it("puts the radius alone back to the new preset's value", async () => {
    const usePresetRadiusLink = screen.getByRole('button', {
      name: presetValueButtonName(LOOK_FORM.radiusScaleLabel),
    });
    await user.click(usePresetRadiusLink);

    const smallButton = screen.getByRole('button', {
      name: LOOK_FORM.radiusScaleOptionLabel.SM,
    });
    const usePresetRadiusButton = screen.queryByRole('button', {
      name: presetValueButtonName(LOOK_FORM.radiusScaleLabel),
    });
    expect(smallButton).toHaveAttribute(ARIA_ATTRIBUTE.PRESSED, String(true));
    expect(usePresetRadiusButton).not.toBeInTheDocument();
  });
});
