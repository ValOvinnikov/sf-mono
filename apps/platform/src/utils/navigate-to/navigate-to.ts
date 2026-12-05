import { needsNewDocument } from '@platform/utils/draft-preview-routes/draft-preview-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';

type TPushRouter = { push: (href: string) => void };

export const navigateTo = (router: TPushRouter, href: string) => {
  if (needsNewDocument(window.location.pathname, href)) {
    loadDocument(href);
    return;
  }
  router.push(href);
};
