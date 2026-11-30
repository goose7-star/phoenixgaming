import type { ReactNode } from 'react';
import { Card } from '../ui';
import { BrandMark } from './BrandMark';

export function AuthPanel({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="phx-auth">
      <div className="phx-auth__heat" aria-hidden="true" />
      <Card cut="lg" className="phx-auth__panel phx-rise">
        <div className="phx-auth__inner">
          <BrandMark size={44} />
          <h1 className="phx-auth__title">{title}</h1>
          <p className="phx-auth__sub">{subtitle}</p>
          {children}
          <p className="phx-auth__foot">{footer}</p>
        </div>
      </Card>
    </div>
  );
}
