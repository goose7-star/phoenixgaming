import { useEffect } from 'react';

export function useDocumentTitle(title: string | null | undefined) {
  useEffect(() => {
    const base = 'PHOENIX Gaming';
    document.title = title ? `${title} · ${base}` : base;
  }, [title]);
}
