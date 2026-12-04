import { adminRoutes } from '@platform/utils/routes/routes';

import { messages } from './messages';

const { pageMetadata: PAGE } = messages;

export type TCatalogPage = {
  name: string;
  path: string;
  heading: string;
};

export const ownerPages = {
  look: {
    name: PAGE.look,
    path: adminRoutes.dashboardLook(),
    heading: messages.lookForm.heading,
  },
  voice: {
    name: PAGE.voice,
    path: adminRoutes.dashboardVoice(),
    heading: messages.voiceSettings.heading,
  },
  features: {
    name: PAGE.features,
    path: adminRoutes.dashboardFeatures(),
    heading: messages.featuresSettings.heading,
  },
  languages: {
    name: PAGE.languages,
    path: adminRoutes.dashboardLanguages(),
    heading: messages.languagesSettings.heading,
  },
  domain: {
    name: PAGE.tenantDomain,
    path: adminRoutes.dashboardDomain(),
    heading: messages.tenantDomainPage.pageTitle,
  },
  email: {
    name: PAGE.email,
    path: adminRoutes.dashboardEmail(),
    heading: messages.emailForm.pageHeading,
  },
  team: {
    name: PAGE.team,
    path: adminRoutes.dashboardTeam(),
    heading: messages.teamPage.title,
  },
  subscribers: {
    name: PAGE.subscribers,
    path: adminRoutes.dashboardSubscribers(),
    heading: messages.subscribersPage.title,
  },
  leads: {
    name: PAGE.leads,
    path: adminRoutes.dashboardLeads(),
    heading: messages.leadsView.title,
  },
  billing: {
    name: PAGE.billing,
    path: adminRoutes.dashboardBilling(),
    heading: messages.billingPage.title,
  },
  help: {
    name: PAGE.help,
    path: adminRoutes.dashboardHelp(),
    heading: messages.helpView.title,
  },
} satisfies Record<string, TCatalogPage>;
