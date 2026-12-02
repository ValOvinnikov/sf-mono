import { Card } from '@platform/components/shared/card';
import { DetailList } from '@platform/components/shared/detail-list';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import type { TClientTenant } from '@platform/server/tenants/to-client-tenant';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { useTranslations } from 'next-intl';

export type TContentWorkspaceCardProps = {
  tenant: TClientTenant;
};

export const ContentWorkspaceCard = ({
  tenant,
}: TContentWorkspaceCardProps) => {
  const {
    contentSource,
    sanityProjectId,
    sanityDataset,
    hasSanityReadToken,
    webhookCreatedAt,
  } = tenant;
  const t = useTranslations('tenantOverviewPage');

  return (
    <Card>
      <Card.Header
        title={t('contentWorkspaceCardTitle')}
        actions={
          <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
            {t('platformBadge')}
          </StatusBadge>
        }
      />
      <Card.Body>
        <DetailList>
          {isPostgresContentSource(contentSource) ? (
            <DetailList.Row label={t('contentSourceLabel')} isMono={true}>
              {contentSource}
            </DetailList.Row>
          ) : (
            <>
              <DetailList.Row label={t('sanityProjectLabel')} isMono={true}>
                {sanityProjectId ?? t('notSetValue')}
              </DetailList.Row>
              <DetailList.Row label={t('datasetLabel')} isMono={true}>
                {sanityDataset ?? t('notSetValue')}
              </DetailList.Row>
              <DetailList.Row label={t('readTokenLabel')}>
                <StatusBadge
                  tone={hasSanityReadToken ? BADGE_TONE.OK : BADGE_TONE.NEUTRAL}
                >
                  {hasSanityReadToken
                    ? t('readTokenStored')
                    : t('readTokenNotSet')}
                </StatusBadge>
              </DetailList.Row>
              <DetailList.Row label={t('revalidateHookLabel')}>
                <StatusBadge
                  tone={webhookCreatedAt ? BADGE_TONE.OK : BADGE_TONE.NEUTRAL}
                >
                  {webhookCreatedAt
                    ? t('revalidateHookActive')
                    : t('revalidateHookNotSet')}
                </StatusBadge>
              </DetailList.Row>
            </>
          )}
        </DetailList>
      </Card.Body>
    </Card>
  );
};
