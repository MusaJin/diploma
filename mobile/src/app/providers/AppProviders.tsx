import React from 'react';
import { AuthProvider } from '../../features/auth/model/AuthContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
