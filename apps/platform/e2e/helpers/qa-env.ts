export type TQaOwner = {
  domain: string;
  sessionToken: string;
};

const readQaEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set: see "Platform flow specs" in docs/context/getting-started.md.`,
    );
  }
  return value;
};

export const qaOperatorSessionToken = () =>
  readQaEnv('PLATFORM_E2E_OPERATOR_TOKEN');

export const qaAdminSessionToken = () => readQaEnv('PLATFORM_E2E_ADMIN_TOKEN');

export const qaReaderSessionToken = () =>
  readQaEnv('PLATFORM_E2E_READER_TOKEN');

export const qaGrowthOwner = (): TQaOwner => ({
  domain: readQaEnv('PLATFORM_E2E_GROWTH_DOMAIN'),
  sessionToken: readQaEnv('PLATFORM_E2E_GROWTH_OWNER_TOKEN'),
});

export const qaFreeOwner = (): TQaOwner => ({
  domain: readQaEnv('PLATFORM_E2E_FREE_DOMAIN'),
  sessionToken: readQaEnv('PLATFORM_E2E_FREE_OWNER_TOKEN'),
});

export const qaScratchOwner = (): TQaOwner => ({
  domain: readQaEnv('PLATFORM_E2E_SCRATCH_DOMAIN'),
  sessionToken: readQaEnv('PLATFORM_E2E_SCRATCH_OWNER_TOKEN'),
});

const qaPostgresDomain = () => readQaEnv('PLATFORM_E2E_POSTGRES_DOMAIN');

export const qaPostgresOwner = (): TQaOwner => ({
  domain: qaPostgresDomain(),
  sessionToken: readQaEnv('PLATFORM_E2E_POSTGRES_OWNER_TOKEN'),
});

export const qaPostgresEditor = (): TQaOwner => ({
  domain: qaPostgresDomain(),
  sessionToken: readQaEnv('PLATFORM_E2E_POSTGRES_EDITOR_TOKEN'),
});

export const qaSiteUrl = (domain: string) => `https://${domain}/`;

export const qaSitePageUrl = (domain: string, path: string) =>
  new URL(path, qaSiteUrl(domain)).href;
