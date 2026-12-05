import {
  TenantSingletonEditorPage,
  type TTenantSingletonPageProps,
} from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentNavigation');
}

export default async function TenantNavigationPage(
  props: TTenantSingletonPageProps,
) {
  return TenantSingletonEditorPage({
    ...props,
    section: CONTENT_SECTION.NAVIGATION,
  });
}
