import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { themeTokens } from './tokens';

export interface PillTabOption<T extends string> {
  key: T;
  label: string;
}

interface PillTabsProps<T extends string> {
  options: PillTabOption<T>[];
  activeKey: T;
  onSelect: (key: T) => void;
  compact?: boolean;
}

export function PillTabs<T extends string>({
  options,
  activeKey,
  onSelect,
  compact = false,
}: PillTabsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map((option) => {
        const isActive = option.key === activeKey;
        return (
          <Pressable
            key={option.key}
            onPress={() => onSelect(option.key)}
            style={({ pressed }) => [
              styles.pill,
              compact && styles.pillCompact,
              isActive ? styles.pillActive : styles.pillInactive,
              pressed && styles.pillPressed,
            ]}
          >
            <View>
              <Text
                style={[
                  styles.label,
                  compact && styles.labelCompact,
                  isActive ? styles.labelActive : styles.labelInactive,
                ]}
              >
                {option.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    borderRadius: themeTokens.radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
  },
  pillCompact: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: {
    backgroundColor: themeTokens.colors.pillActiveBg,
    borderColor: themeTokens.colors.pillActiveBg,
  },
  pillInactive: {
    backgroundColor: themeTokens.colors.pillInactiveBg,
    borderColor: themeTokens.colors.glassBorder,
  },
  pillPressed: {
    opacity: 0.85,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 12,
  },
  labelActive: {
    color: themeTokens.colors.pillActiveText,
  },
  labelInactive: {
    color: themeTokens.colors.pillInactiveText,
  },
});
