import { TriangleAlert } from 'lucide-react';
import { Button, EmptyState } from '../ui';
import { useT } from '../../lib/i18n';

export function RouteError() {
  const t = useT();
  return (
    <div className="phx-main">
      <EmptyState
        align="center"
        headingLevel={2}
        icon={<TriangleAlert size={22} />}
        title={t('errors.INTERNAL')}
        body={t('common.unknownError')}
        action={<Button variant="secondary" onClick={() => window.location.reload()}>{t('common.retry')}</Button>}
      />
    </div>
  );
}
