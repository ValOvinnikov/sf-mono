import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguages } from '@platform/server/content/resolve-content-languages';
import { readContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { IWithChildren } from '@shinefold/config/react';
import type { TSearchParam } from '@shinefold/config/types';

export type TContentLanguageScopeProps = IWithChildren & {
  context: Pick<TTenantMembershipContext, 'tenant' | 'viewer'>;
  language: TSearchParam;
};

export const ContentLanguageScope = ({
  context: { tenant, viewer },
  language,
  children,
}: TContentLanguageScopeProps) => {
  const languages = resolveContentLanguages(tenant);

  return (
    <ContentLanguageProvider
      value={{
        ...languages,
        current: readContentLanguageParam(language, languages),
        canUpgrade: viewer.isOwner,
      }}
    >
      {children}
    </ContentLanguageProvider>
  );
};
