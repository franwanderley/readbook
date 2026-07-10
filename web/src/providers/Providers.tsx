'use client';

import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { SWRConfig } from 'swr';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <SWRConfig
        value={{
          revalidateOnFocus: true,
          shouldRetryOnError: false,
          fetcher: async (url: string) => {
            const token = localStorage.getItem('readbook_token');
            const res = await fetch(url, {
              headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
            });
            if (!res.ok) {
              const errData = await res.json().catch(() => ({}));
              throw new Error(errData.error || 'Erro na requisição');
            }
            return res.json();
          },
        }}
      >
        {children}
      </SWRConfig>
    </GoogleOAuthProvider>
  );
}
