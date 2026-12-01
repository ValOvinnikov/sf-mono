const NEON_POOLER_SUFFIX = /-pooler(?=\.)/;

function endpointHost(host: string): string {
  return host.toLowerCase().replace(NEON_POOLER_SUFFIX, '');
}

// Neon's pooled and direct hosts differ only by `-pooler`, so either form of DEVELOPMENT_DB_HOST matches.
export function assertDevelopmentDatabase(
  tool: string,
  databaseUrl: string,
  developmentHost: string,
): void {
  const { hostname } = new URL(databaseUrl);

  if (endpointHost(hostname) !== endpointHost(developmentHost)) {
    throw new Error(
      `${tool}: DATABASE_URL points at "${hostname}", not the development database "${developmentHost}"; nothing was written.`,
    );
  }
}
