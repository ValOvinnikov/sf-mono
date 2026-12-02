import {
  field,
  type TContentValue,
} from '@shinefold/config/content-model/format';

const LAYOUT_FIELD = 'layout';

export const layoutField = ({
  default: defaultValue,
}: { default?: TContentValue } = {}) =>
  field.named('layout', { default: defaultValue });

export const wideLayoutField = () =>
  field.named('wideLayout', {
    name: LAYOUT_FIELD,
  });

export const ctaLayoutField = () =>
  field.named('ctaLayout', { name: LAYOUT_FIELD });

export const heroLayoutField = () =>
  field.named('heroLayout', {
    name: LAYOUT_FIELD,
  });
