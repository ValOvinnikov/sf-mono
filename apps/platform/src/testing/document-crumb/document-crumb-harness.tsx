import {
  type TDocumentCrumb,
  useDocumentCrumb,
  useSupplyDocumentCrumb,
} from '@platform/context/document-crumb-provider';

export const MOCK_CRUMB_TEST_ID = 'mock-document-crumb';

export const DocumentCrumbSupplier = (crumb: TDocumentCrumb) => {
  useSupplyDocumentCrumb(crumb);

  return null;
};

export const DocumentCrumbReader = () => {
  const crumb = useDocumentCrumb();

  return (
    <span data-testid={MOCK_CRUMB_TEST_ID} data-href={crumb?.listHref}>
      {crumb?.title}
    </span>
  );
};
