import { useT } from '../../lib/i18n';

export function Spinner({ label }: { label?: string }) {
  const t = useT();
  return <span className="phx-spinner" role="status" aria-label={label ?? t('ui.loading')} />;
}
