import type {
  TSidebarNavItem,
  TSidebarNavSection,
} from '@platform/components/features/layout/sidebar';
import type { TRegisteredIconName } from '@platform/components/shared/icon';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_NAV_SECTIONS } from '@platform/constants/content-nav';
import type { TTenantNavHrefs } from '@platform/utils/configuration-nav-items/configuration-nav-items';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import { isPendingStudioAccess } from '@platform/utils/pending-studio-access/pending-studio-access';
import { ownerStudioAccessTone } from '@platform/utils/status-tone/status-tone';
import { ICONS } from '@shinefold/config';
import {
  STUDIO_ACCESS,
  type TStudioAccess,
  type TPendingStudioAccess,
} from '@shinefold/config/constants';
import { hasLength } from '@shinefold/utils/primitives';

export type TStudioNav = {
  hasStudio: boolean;
  canEditContent?: boolean;
  studioAccess?: TStudioAccess;
};

const STUDIO_ACCESS_LINE_ICON: Record<
  TPendingStudioAccess,
  TRegisteredIconName
> = {
  [STUDIO_ACCESS.INVITE_SENT]: ICONS.MAIL,
  [STUDIO_ACCESS.ACTIVATING]: ICONS.CLOCK,
  [STUDIO_ACCESS.STALLED]: ICONS.WARNING,
};

export const studioNavItem = (
  t: TLooseTranslator,
  href: string,
  access?: TStudioAccess,
): TSidebarNavItem => ({
  label: t('studio'),
  icon: ICONS.STUDIO,
  href,
  ...(isPendingStudioAccess(access) && {
    status: {
      text: t(`studioAccessLine.${access}`),
      icon: STUDIO_ACCESS_LINE_ICON[access],
      tone: ownerStudioAccessTone(access),
    },
  }),
});

const contentNavItems = (
  t: TLooseTranslator,
  hrefs: Pick<TTenantNavHrefs, 'studio' | 'content'>,
  { hasStudio, canEditContent = false, studioAccess }: TStudioNav,
): TSidebarNavItem[] => {
  if (hasStudio) {
    return [studioNavItem(t, hrefs.studio, studioAccess)];
  }

  if (!canEditContent) {
    return [];
  }

  return [
    ...CONTENT_NAV_SECTIONS.map(({ section, icon }) => ({
      label: t(`contentSections.${section}`),
      icon,
      href: hrefs.content(section),
    })),
    {
      label: t('contentMore'),
      icon: ICONS.LAYERS,
      href: hrefs.content(CONTENT_SECTION.MORE),
    },
  ];
};

export const contentNavSections = (
  t: TLooseTranslator,
  hrefs: Pick<TTenantNavHrefs, 'studio' | 'content'>,
  nav: TStudioNav,
): TSidebarNavSection[] => {
  const items = contentNavItems(t, hrefs, nav);

  return hasLength(items) ? [{ label: t('contentSectionLabel'), items }] : [];
};
