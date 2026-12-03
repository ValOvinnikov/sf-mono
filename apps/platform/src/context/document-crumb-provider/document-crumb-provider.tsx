'use client';

import type { TMaybeUndefined } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { createContext, useContext, useEffect, useState } from 'react';

export type TDocumentCrumb = {
  documentId: string;
  title: string;
  listHref: string;
};

type TDocumentCrumbContext = {
  crumb: TMaybeUndefined<TDocumentCrumb>;
  setCrumb: (crumb: TMaybeUndefined<TDocumentCrumb>) => void;
};

const DocumentCrumbContext = createContext<TDocumentCrumbContext>({
  crumb: undefined,
  setCrumb: () => undefined,
});

export const DocumentCrumbProvider = ({ children }: IWithChildren) => {
  const [crumb, setCrumb] = useState<TMaybeUndefined<TDocumentCrumb>>();

  return (
    <DocumentCrumbContext value={{ crumb, setCrumb }}>
      {children}
    </DocumentCrumbContext>
  );
};

export const useDocumentCrumb = (): TMaybeUndefined<TDocumentCrumb> =>
  useContext(DocumentCrumbContext).crumb;

export const useSupplyDocumentCrumb = ({
  documentId,
  title,
  listHref,
}: TDocumentCrumb) => {
  const { setCrumb } = useContext(DocumentCrumbContext);

  useEffect(() => {
    setCrumb({ documentId, title, listHref });
  }, [setCrumb, documentId, title, listHref]);

  useEffect(() => () => setCrumb(undefined), [setCrumb]);
};
