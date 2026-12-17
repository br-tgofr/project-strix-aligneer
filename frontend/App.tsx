import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import './src/i18n';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { AuthUser } from './src/services/authService';

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const handleLoginSuccess = (user: AuthUser, token: string) => {
    setAuthUser(user);
    setAccessToken(token);
  };

  const handleLogout = () => {
    setAuthUser(null);
    setAccessToken(null);
  };

  return (
    <>
      <StatusBar style="dark" />
      {authUser && accessToken ? (
        <DashboardScreen user={authUser} onLogout={handleLogout} />
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </>
  );
}
