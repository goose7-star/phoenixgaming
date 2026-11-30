import { SearchX } from 'lucide-react';
import { ButtonLink, EmptyState } from '../components/ui';
import { useT } from '../lib/i18n';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export default function NotFound() {
  const t = useT();
  useDocumentTitle(t('common.notFoundTitle'));
  return (
    <EmptyState
      align="center"
      headingLevel={1}
      icon={<SearchX size={22} />}
      title={t('common.notFoundTitle')}
      body={t('common.notFoundBody')}
      action={<ButtonLink to="/" variant="primary">{t('common.goHome')}</ButtonLink>}
    />
  );
}
