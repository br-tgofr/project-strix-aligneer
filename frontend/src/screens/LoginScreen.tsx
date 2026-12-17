import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ApiError } from '../services/apiClient';
import { AuthUser, loginWithCredentials } from '../services/authService';
import { AuroraBackground } from '../theme/AuroraBackground';
import { BentoCard } from '../theme/BentoCard';
import { themeTokens } from '../theme/tokens';

interface LoginScreenProps {
  onLoginSuccess: (user: AuthUser, token: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const { t: tAuth } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleQuickFill = () => {
    setEmail('admin@erpestoque.local');
    setPassword('Admin@123');
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage(tAuth('errors.emptyFields'));
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await loginWithCredentials(email.trim(), password);
      onLoginSuccess(response.user, response.access_token);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(
          error.status === 401
            ? tAuth('errors.invalidCredentials')
            : error.message
        );
      } else {
        // Fallback demo mode when local backend is not started yet
        if (
          email.trim().toLowerCase() === 'admin@erpestoque.local' &&
          password === 'Admin@123'
        ) {
          onLoginSuccess(
            {
              id: 'usr-admin-001',
              full_name: 'Administrador ERP',
              email: 'admin@erpestoque.local',
              role: 'admin',
            },
            'local-demo-token'
          );
          return;
        }
        setErrorMessage(tCommon('errors.network'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuroraBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topBar}>
            <View style={styles.brandBadge}>
              <Text style={styles.brandTitle}>{tCommon('appName')}</Text>
              <Text style={styles.brandSubtitle}>{tCommon('appSubtitle')}</Text>
            </View>
            <LanguageSwitcher />
          </View>

          <View style={styles.centerContainer}>
            <BentoCard padding={28} style={styles.loginCard}>
              <Text style={styles.title}>{tAuth('title')}</Text>
              <Text style={styles.subtitle}>{tAuth('subtitle')}</Text>

              {errorMessage ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{tAuth('emailLabel')}</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder={tAuth('emailPlaceholder')}
                  placeholderTextColor={themeTokens.colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{tAuth('passwordLabel')}</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder={tAuth('passwordPlaceholder')}
                  placeholderTextColor={themeTokens.colors.textMuted}
                  secureTextEntry
                  style={styles.input}
                />
              </View>

              <Pressable
                onPress={handleSubmit}
                disabled={isLoading}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.pressed,
                  isLoading && styles.disabled,
                ]}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitText}>{tAuth('submitButton')}</Text>
                )}
              </Pressable>

              <View style={styles.demoFooter}>
                <Text style={styles.demoHint}>{tAuth('demoHint')}</Text>
                <Pressable onPress={handleQuickFill}>
                  <Text style={styles.demoLink}>{tAuth('demoQuickFill')}</Text>
                </Pressable>
              </View>
            </BentoCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuroraBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  brandBadge: {
    gap: 2,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  brandSubtitle: {
    fontSize: 12,
    color: themeTokens.colors.textSecondary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  loginCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: themeTokens.radii.bentoLarge,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: themeTokens.colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: themeTokens.colors.textSecondary,
    marginTop: 6,
    marginBottom: 22,
  },
  errorBanner: {
    backgroundColor: themeTokens.colors.dangerBg,
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: themeTokens.colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: themeTokens.colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: themeTokens.colors.inputBg,
    borderWidth: 1,
    borderColor: themeTokens.colors.inputBorder,
    borderRadius: themeTokens.radii.input,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 14,
    color: themeTokens.colors.textPrimary,
  },
  submitButton: {
    backgroundColor: themeTokens.colors.pillActiveBg,
    borderRadius: themeTokens.radii.pill,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.65,
  },
  demoFooter: {
    marginTop: 20,
    alignItems: 'center',
    gap: 6,
  },
  demoHint: {
    fontSize: 12,
    color: themeTokens.colors.textMuted,
    textAlign: 'center',
  },
  demoLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
});
