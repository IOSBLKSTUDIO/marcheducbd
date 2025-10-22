import { ReactNode } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  // Le layout admin est géré par /admin/layout.tsx
  // Ce composant est juste un wrapper pour la cohérence
  return <>{children}</>;
}
