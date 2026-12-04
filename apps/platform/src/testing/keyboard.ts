import { KEY } from '@platform/constants/keyboard';

export const USER_EVENT_KEY = {
  ARROW_LEFT: `{${KEY.ARROW_LEFT}}`,
  ARROW_RIGHT: `{${KEY.ARROW_RIGHT}}`,
  ARROW_DOWN: `{${KEY.ARROW_DOWN}}`,
  ARROW_UP: `{${KEY.ARROW_UP}}`,
  HOME: `{${KEY.HOME}}`,
  END: `{${KEY.END}}`,
  ENTER: `{${KEY.ENTER}}`,
  SPACE: KEY.SPACE,
  TAB: `{${KEY.TAB}}`,
  ESCAPE: `{${KEY.ESCAPE}}`,
  BACKSPACE: '{Backspace}',
  CONTROL_S: '{Control>}s{/Control}',
  CONTROL_A: '{Control>}a{/Control}',
  CONTROL_Z: '{Control>}z{/Control}',
  CONTROL_ALT_3: '{Control>}{Alt>}3{/Alt}{/Control}',
  CONTROL_SHIFT_X: '{Control>}{Shift>}X{/Shift}{/Control}',
} as const;
