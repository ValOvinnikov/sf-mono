import { isFramingRoute } from '@platform/utils/draft-preview-routes/draft-preview-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';

type TPushRouter = { push: (href: string) => void };

export const navigateTo = (router: TPushRouter, href: string) => {
  if (isFramingRoute(href)) {
    loadDocument(href);
    return;
  }
  router.push(href);
};
