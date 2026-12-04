import { DeadEndView } from '@platform/components/features/layout/dead-end-view';
import { LinkButton } from '@platform/components/shared/link-button';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('signInError');
}

type TProps = {
  searchParams: Promise<{ error?: string }>;
};

const SPENT_LINK_ERROR = 'Verification';

export default async function SignInErrorPage({ searchParams }: TProps) {
  const [{ error }, t] = await Promise.all([
    searchParams,
    getTranslations('signInErrorPage'),
  ]);
  const badge = { label: t('badge'), tone: BADGE_TONE.BRAND } as const;

  if (error === SPENT_LINK_ERROR) {
    return (
      <DeadEndView
        badge={badge}
        title={t('linkSpentHeading')}
        description={t('linkSpentDescription')}
        action={
          <LinkButton
            href={adminRoutes.signIn()}
            buttonStyle={{ variant: BUTTON_VARIANT.PRIMARY }}
          >
            {t('requestNewLink')}
          </LinkButton>
        }
      />
    );
  }

  return (
    <DeadEndView
      badge={badge}
      // eslint-disable-next-line shinefold-touched/prefer-shared-constant -- a message key, not POST_FIELD.HEADING
      title={t('heading')}
      description={t('description')}
      action={
        <LinkButton
          href={adminRoutes.signIn()}
          buttonStyle={{ variant: BUTTON_VARIANT.SECONDARY }}
        >
          {t('backToSignIn')}
        </LinkButton>
      }
    />
  );
}
