import { setPersistentCookie } from '@platform/utils/persistent-cookie/persistent-cookie';
import { useState } from 'react';

// This state, not the cookie, is authoritative: a layout never re-renders on client navigation.
export const usePersistentFlag = (
  cookieName: string,
  initialValue: boolean,
) => {
  const [value, setValue] = useState(initialValue);

  const remember = (next: boolean) => {
    setPersistentCookie(cookieName, String(next));
    setValue(next);
  };

  return [value, remember] as const;
};
