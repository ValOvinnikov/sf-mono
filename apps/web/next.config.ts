// The constants barrel pulls in aliased runtime imports Next's config transpiler cannot resolve, so import the one file.
import { EMBED_ORIGINS } from '@shinefold/config/constants/embed';
import { URI_SCHEME } from '@shinefold/config/constants/uri-scheme';
import { createNextConfig } from '@shinefold/next-config/preset';
import { withBotId } from 'botid/next/config';

import {
  buildContentSecurityPolicy,
  FRAME_ANCESTORS_NONE,
} from './src/config/content-security-policy';
import { IMAGE_HOST } from './src/config/image-hosts';
import { PREVIEW_TOKEN_QUERY_PARAM } from './src/server/draft-preview/constants/constants';

// withBotId wraps last: its own headers for the challenge path must follow, and so override, the site-wide CSP and X-Frame-Options.
export default withBotId(
  createNextConfig({
    contentSecurityPolicy: buildContentSecurityPolicy(
      FRAME_ANCESTORS_NONE,
      EMBED_ORIGINS,
    ),
    proxyOwnsFramingForQueryParam: PREVIEW_TOKEN_QUERY_PARAM,
    experimental: {
      // No single root layout exists to compose a 404 from: `<html lang>` is owned by `[tenant]/[locale]/layout.tsx`.
      globalNotFound: true,
    },
    transpilePackages: [
      '@shinefold/ui',
      '@shinefold/service',
      '@shinefold/config',
      '@shinefold/email',
      '@shinefold/next-config',
    ],
    images: {
      // Next's static-image types declare `*.svg` as `any`, clashing with @shinefold/ui's typed SVGR declarations.
      disableStaticImages: true,
      remotePatterns: [
        {
          protocol: URI_SCHEME.HTTPS,
          hostname: IMAGE_HOST.SANITY_CDN,
        },
        {
          protocol: URI_SCHEME.HTTPS,
          hostname: IMAGE_HOST.VERCEL_BLOB,
        },
      ],
    },
  }),
);
