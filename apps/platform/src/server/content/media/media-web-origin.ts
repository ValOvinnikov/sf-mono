import 'server-only';

import { env } from '@platform/utils/env/env';

// Starter placeholders are stored as paths only the web app serves.
export const onWebOrigin = <TAsset extends { url: string }>(
  asset: TAsset,
): TAsset => {
  const { WEB_APP_URL: webAppUrl } = env;

  return webAppUrl
    ? { ...asset, url: new URL(asset.url, webAppUrl).toString() }
    : asset;
};
