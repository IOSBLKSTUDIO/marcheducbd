'use client';

import { ReactNode, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { NavigationProgress } from './NavigationProgress';

// Lazy load heavy components to improve initial page load
const FloatingGameMenu = dynamic(() => import('./FloatingGameMenu').then(mod => ({ default: mod.FloatingGameMenu })), {
  ssr: false,
});

const AgeVerificationModal = dynamic(() => import('./AgeVerificationModal').then(mod => ({ default: mod.AgeVerificationModal })), {
  ssr: false,
});

const Chatbot = dynamic(() => import('./Chatbot').then(mod => ({ default: mod.Chatbot })), {
  ssr: false,
});

const CookieConsent = dynamic(() => import('./CookieConsent').then(mod => ({ default: mod.CookieConsent })), {
  ssr: false,
});

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <AgeVerificationModal />
      {children}
      <FloatingGameMenu />
      <Chatbot />
      <CookieConsent />
    </>
  );
}
