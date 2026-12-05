import 'server-only';

import { cookies } from 'next/headers';

export const readPersistentFlag = async (name: string): Promise<boolean> =>
  (await cookies()).get(name)?.value === String(true);
