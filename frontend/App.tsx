import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import './src/i18n';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { AuthUser, getAuthenticatedProfile } from './src/services/authService';
import {
  clearStoredSession,
  loadStoredSession,
  saveStoredSession,
} from './src/services/sessionStorage';
import { AuroraBackground } from './src/theme/AuroraBackground';

export default function App() {
  const initialSession = loadStoredSession();
  const [authUser, setAuthUser] = useState<AuthUser | null>(
    initialSession?.user ?? null
  );
  const [accessToken, setAccessToken] = useState<string | null>(
    initialSession?.token ?? null
  );
  const [isRestoring, setIsRestoring] = useState<boolean>(Boolean(initialSession));

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const existingIcons = document.querySelectorAll("link[rel*='icon']");
      existingIcons.forEach((el) => el.parentNode?.removeChild(el));
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (!initialSession?.token) {
      setIsRestoring(false);
      return;
    }

    let isMounted = true;
    getAuthenticatedProfile(initialSession.token)
      .then((verifiedUser) => {
        if (!isMounted) return;
        setAuthUser(verifiedUser);
        setAccessToken(initialSession.token);
        saveStoredSession({ user: verifiedUser, token: initialSession.token });
      })
      .catch(() => {
        if (!isMounted) return;
        clearStoredSession();
        setAuthUser(null);
        setAccessToken(null);
      })
      .finally(() => {
        if (isMounted) setIsRestoring(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLoginSuccess = (user: AuthUser, token: string) => {
    saveStoredSession({ user, token });
    setAuthUser(user);
    setAccessToken(token);
  };

  const handleLogout = () => {
    clearStoredSession();
    setAuthUser(null);
    setAccessToken(null);
  };

  return (
    <>
      <StatusBar style="dark" />
      {isRestoring ? (
        <AuroraBackground>
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        </AuroraBackground>
      ) : authUser && accessToken ? (
        <DashboardScreen
          user={authUser}
          token={accessToken}
          onLogout={handleLogout}
        />
      ) : (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
