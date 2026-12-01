import {
  readLocalizedString,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

import { TIMELINE_MARKER_STYLE } from '@shinefold/config/constants';

export const checkTimelineMarkerRequired: TRuleCheck = ({
  value,
  document: { markerStyle },
  context: { defaultLanguage },
}) =>
  reportWhen(
    markerStyle === TIMELINE_MARKER_STYLE.LABELLED &&
      isUndefined(readLocalizedString(value, defaultLanguage)),
  );
