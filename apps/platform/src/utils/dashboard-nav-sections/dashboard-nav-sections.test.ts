import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  ALWAYS_AVAILABLE_KEYS,
  CONFIGURATION_KEYS,
  itemKeyed,
  labelsOf,
  NO_PLAN_PAGE,
  tNavSections as t,
  translated,
  WITH_CONTENT_EDITOR,
  WITH_STUDIO,
  WITHOUT_STUDIO,
} from '@platform/testing/layout/nav-sections';
import {
  EVERY_PLAN_PAGE,
  type TPlanPageAccess,
} from '@platform/utils/plan-page-access/plan-page-access';
import { adminRoutes } from '@platform/utils/routes/routes';
import { STUDIO_ACCESS } from '@shinefold/config/constants';

import { dashboardNavSections } from './dashboard-nav-sections';

const configurationOfDashboard = (access: TPlanPageAccess = EVERY_PLAN_PAGE) =>
  dashboardNavSections(t, access, WITH_STUDIO)[2]!;

describe(dashboardNavSections, () => {
  it("gives the Studio link the owner's access line", () => {
    const [, content] = dashboardNavSections(t, EVERY_PLAN_PAGE, {
      hasStudio: true,
      studioAccess: STUDIO_ACCESS.STALLED,
    });

    expect(content!.items[0]?.status?.text).toBe(
      t(`studioAccessLine.${STUDIO_ACCESS.STALLED}`),
    );
  });

  it('opens with a Dashboard section holding only Overview', () => {
    const [dashboard] = dashboardNavSections(t, EVERY_PLAN_PAGE, WITH_STUDIO);
    const [overview, ...rest] = dashboard!.items;

    expect(dashboard!.label).toBe(t('dashboardLabel'));
    expect(overview?.label).toBe(t('overview'));
    expect(overview?.href).toBe(adminRoutes.dashboard());
    expect(rest).toEqual([]);
  });

  it('links Studio in the Content section', () => {
    const [, content] = dashboardNavSections(t, EVERY_PLAN_PAGE, WITH_STUDIO);
    const [studio, ...rest] = content!.items;

    expect(studio?.label).toBe(t('studio'));
    expect(studio?.href).toBe(adminRoutes.dashboardStudio());
    expect(rest).toEqual([]);
  });

  it('has no Content section for a site without the Studio', () => {
    const labels = dashboardNavSections(t, EVERY_PLAN_PAGE, WITHOUT_STUDIO).map(
      (section) => section.label,
    );

    expect(labels).not.toContain(t('contentSectionLabel'));
    expect(labels).toContain(t('configurationSectionLabel'));
  });

  it('links Pages, Posts, Modules, Templates, Media, Navigation, More for a Postgres site editor', () => {
    const [, content] = dashboardNavSections(
      t,
      EVERY_PLAN_PAGE,
      WITH_CONTENT_EDITOR,
    );
    const [pages, posts, modules, templates, media, navigation, more, ...rest] =
      content!.items;

    expect(content!.label).toBe(t('contentSectionLabel'));
    expect(pages?.label).toBe(t(`contentSections.${CONTENT_SECTION.PAGES}`));
    expect(pages?.href).toBe(
      adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
    );
    expect(posts?.label).toBe(t(`contentSections.${CONTENT_SECTION.POSTS}`));
    expect(posts?.href).toBe(
      adminRoutes.dashboardContent(CONTENT_SECTION.POSTS),
    );
    expect(modules?.label).toBe(
      t(`contentSections.${CONTENT_SECTION.MODULES}`),
    );
    expect(modules?.href).toBe(
      adminRoutes.dashboardContent(CONTENT_SECTION.MODULES),
    );
    expect(templates?.label).toBe(
      t(`contentSections.${CONTENT_SECTION.TEMPLATES}`),
    );
    expect(templates?.href).toBe(
      adminRoutes.dashboardContent(CONTENT_SECTION.TEMPLATES),
    );
    expect(media?.label).toBe(t(`contentSections.${CONTENT_SECTION.MEDIA}`));
    expect(media?.href).toBe(adminRoutes.dashboardMedia());
    expect(navigation?.label).toBe(
      t(`contentSections.${CONTENT_SECTION.NAVIGATION}`),
    );
    expect(navigation?.href).toBe(
      adminRoutes.dashboardContent(CONTENT_SECTION.NAVIGATION),
    );
    expect(more?.label).toBe(t('contentMore'));
    expect(more?.href).toBe(adminRoutes.dashboardContent(CONTENT_SECTION.MORE));
    expect(rest).toEqual([]);
  });

  it('keeps the Studio and no More for a Sanity site, whatever the role', () => {
    const [, content] = dashboardNavSections(t, EVERY_PLAN_PAGE, {
      hasStudio: true,
      canEditContent: true,
    });

    expect(labelsOf(content!)).toEqual([t('studio')]);
  });

  it('lists every Configuration page when the plan can use them all', () => {
    expect(labelsOf(configurationOfDashboard())).toEqual(
      translated(CONFIGURATION_KEYS),
    );
  });

  it('keeps only the always-available pages when access closes the rest', () => {
    expect(labelsOf(configurationOfDashboard(NO_PLAN_PAGE))).toEqual(
      translated(ALWAYS_AVAILABLE_KEYS),
    );
  });

  it.each([
    'look',
    'voice',
    'features',
    'languages',
    'email',
    'leads',
    'subscribers',
  ] as const)('shows %s only when access opens it', (page) => {
    const withPage = configurationOfDashboard({
      ...NO_PLAN_PAGE,
      [page]: true,
    });
    const withoutPage = configurationOfDashboard({
      ...EVERY_PLAN_PAGE,
      [page]: false,
    });

    expect(labelsOf(withPage)).toContain(t(page));
    expect(labelsOf(withoutPage)).not.toContain(t(page));
  });

  it.each([
    ['look', adminRoutes.dashboardLook()],
    ['voice', adminRoutes.dashboardVoice()],
    ['features', adminRoutes.dashboardFeatures()],
    ['leads', adminRoutes.dashboardLeads()],
    ['languages', adminRoutes.dashboardLanguages()],
    ['domain', adminRoutes.dashboardDomain()],
    ['signIn', adminRoutes.dashboardSignIn()],
    ['email', adminRoutes.dashboardEmail()],
    ['subscribers', adminRoutes.dashboardSubscribers()],
  ])('links Configuration %s to its dashboard page', (key, href) => {
    const item = itemKeyed(configurationOfDashboard(), key);

    expect(item?.href).toBe(href);
  });

  it('never includes the platform-only entries or a tenant label', () => {
    const sections = dashboardNavSections(t, EVERY_PLAN_PAGE, WITH_STUDIO);
    const labels = [
      ...sections.map((section) => section.label),
      ...sections.flatMap(labelsOf),
    ];
    const tenantLabelPrefix = t('tenantLabel', { tenantName: '' });

    expect(labels).not.toContain(t('provisioning'));
    expect(labels).not.toContain(t('dangerZone'));
    expect(
      labels.filter((label) => label.startsWith(tenantLabelPrefix)),
    ).toEqual([]);
  });

  it('ends with an Account section linking Team, then Billing', () => {
    const account = dashboardNavSections(t, EVERY_PLAN_PAGE, WITH_STUDIO).at(
      -1,
    )!;
    const [team, billing, ...rest] = account.items;

    expect(account.label).toBe(t('accountSectionLabel'));
    expect(team?.href).toBe(adminRoutes.dashboardTeam());
    expect(billing?.href).toBe(adminRoutes.dashboardBilling());
    expect(rest).toEqual([]);
  });

  it('keeps Team out of Configuration', () => {
    expect(labelsOf(configurationOfDashboard())).not.toContain(t('team'));
  });

  it.each([
    ['team', { team: false }, [t('billing')]],
    ['billing', { billing: false }, [t('team')]],
  ] as const)(
    'leaves %s out of Account when the member cannot open it',
    (_page, hidden, labels) => {
      const account = dashboardNavSections(
        t,
        { ...EVERY_PLAN_PAGE, ...hidden },
        WITH_STUDIO,
      ).at(-1)!;

      expect(labelsOf(account)).toEqual(labels);
    },
  );

  it('has no Account section for a member who can open neither Team nor Billing', () => {
    const labels = dashboardNavSections(t, NO_PLAN_PAGE, WITH_STUDIO).map(
      (section) => section.label,
    );

    expect(labels).not.toContain(t('accountSectionLabel'));
  });
});
