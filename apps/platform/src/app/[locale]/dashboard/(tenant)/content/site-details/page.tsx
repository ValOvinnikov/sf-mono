import {
  DashboardSingletonEditorPage,
  type TDashboardSingletonPageProps,
} from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentSiteDetails');
}

export default async function DashboardSiteDetailsPage(
  props: TDashboardSingletonPageProps,
) {
  return DashboardSingletonEditorPage({
    ...props,
    section: CONTENT_SECTION.SITE_DETAILS,
  });
}
