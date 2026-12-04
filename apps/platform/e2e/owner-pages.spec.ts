import { adminRoutes } from '@platform/utils/routes/routes';

import { expectPageRenders } from './helpers/expect-page-renders';
import { messages } from './helpers/messages';
import { qaGrowthOwner } from './helpers/qa-env';
import { test } from './helpers/test';

const { pageMetadata: PAGE } = messages;

const OWNER_PAGES = [
  {
    name: PAGE.look,
    path: adminRoutes.dashboardLook(),
    heading: messages.lookForm.heading,
  },
  {
    name: PAGE.voice,
    path: adminRoutes.dashboardVoice(),
    heading: messages.voiceSettings.heading,
  },
  {
    name: PAGE.features,
    path: adminRoutes.dashboardFeatures(),
    heading: messages.featuresSettings.heading,
  },
  {
    name: PAGE.languages,
    path: adminRoutes.dashboardLanguages(),
    heading: messages.languagesSettings.heading,
  },
  {
    name: PAGE.tenantDomain,
    path: adminRoutes.dashboardDomain(),
    heading: messages.tenantDomainPage.pageTitle,
  },
  {
    name: PAGE.email,
    path: adminRoutes.dashboardEmail(),
    heading: messages.emailForm.pageHeading,
  },
  {
    name: PAGE.team,
    path: adminRoutes.dashboardTeam(),
    heading: messages.teamPage.title,
  },
  {
    name: PAGE.subscribers,
    path: adminRoutes.dashboardSubscribers(),
    heading: messages.subscribersPage.title,
  },
  {
    name: PAGE.leads,
    path: adminRoutes.dashboardLeads(),
    heading: messages.leadsView.title,
  },
  {
    name: PAGE.billing,
    path: adminRoutes.dashboardBilling(),
    heading: messages.billingPage.title,
  },
  {
    name: PAGE.help,
    path: adminRoutes.dashboardHelp(),
    heading: messages.helpView.title,
  },
];

test(`an owner's ${PAGE.ownerHome} page renders with no console errors`, async ({
  page,
  openOwnerDashboard,
}) => {
  await openOwnerDashboard(qaGrowthOwner());

  await expectPageRenders(
    page,
    adminRoutes.dashboard(),
    page.getByText(messages.ownerHomePage.description),
  );
});

for (const { name, path, heading } of OWNER_PAGES) {
  test(`an owner's ${name} page renders with no console errors`, async ({
    page,
    openOwnerDashboard,
  }) => {
    await openOwnerDashboard(qaGrowthOwner());

    await expectPageRenders(page, path, heading);
  });
}
