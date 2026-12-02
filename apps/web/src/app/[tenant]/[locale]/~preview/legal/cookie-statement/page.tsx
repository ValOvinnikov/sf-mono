import type { ITenantLocalizedParams } from '@shinefold/config';
import { CookieStatementPage } from '@web/components/pages/cookie-statement-page';
import { buildCookieStatementMetadata } from '@web/metadata/cookie-statement-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildCookieStatementMetadata();
}

export default async function DraftCookieStatementRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <CookieStatementPage />;
}
