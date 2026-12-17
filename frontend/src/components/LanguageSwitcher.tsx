import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themeTokens } from '../theme/tokens';

export const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation('common');
  const currentLang = i18n.language === 'en-US' ? 'en-US' : 'pt-BR';

  const handleToggle = (lang: 'pt-BR' | 'en-US') => {
    i18n.changeLanguage(lang);
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => handleToggle('pt-BR')}
        style={[
          styles.option,
          currentLang === 'pt-BR' ? styles.active : styles.inactive,
        ]}
      >
        <Text
          style={[
            styles.label,
            currentLang === 'pt-BR' ? styles.activeText : styles.inactiveText,
          ]}
        >
          {t('language.ptBR')}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => handleToggle('en-US')}
        style={[
          styles.option,
          currentLang === 'en-US' ? styles.active : styles.inactive,
        ]}
      >
        <Text
          style={[
            styles.label,
            currentLang === 'en-US' ? styles.activeText : styles.inactiveText,
          ]}
        >
          {t('language.enUS')}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: themeTokens.colors.pillInactiveBg,
    borderRadius: themeTokens.radii.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: themeTokens.colors.glassBorder,
  },
  option: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  active: {
    backgroundColor: themeTokens.colors.pillActiveBg,
  },
  inactive: {
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  activeText: {
    color: '#FFFFFF',
  },
  inactiveText: {
    color: themeTokens.colors.textSecondary,
  },
});
