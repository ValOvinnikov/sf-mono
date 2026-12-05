import 'server-only';

import { PAGES_PANEL_HIDDEN_COOKIE } from '@platform/constants/pages-panel';
import { cookies } from 'next/headers';

export const resolveIsPagesPanelHidden = async (): Promise<boolean> =>
  (await cookies()).get(PAGES_PANEL_HIDDEN_COOKIE)?.value === String(true);
