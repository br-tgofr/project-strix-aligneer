export const themeTokens = {
  colors: {
    background: '#F5F7FB',
    auroraMint: 'rgba(134, 239, 172, 0.35)',
    auroraBlue: 'rgba(147, 197, 253, 0.38)',
    auroraLilac: 'rgba(216, 180, 254, 0.35)',

    glassSurface: 'rgba(255, 255, 255, 0.80)',
    glassBorder: 'rgba(255, 255, 255, 0.92)',
    pillInactiveBg: 'rgba(255, 255, 255, 0.72)',
    pillActiveBg: '#111827',
    pillActiveText: '#FFFFFF',
    pillInactiveText: '#374151',

    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    inputBg: 'rgba(255, 255, 255, 0.88)',
    inputBorder: '#E2E8F0',
    danger: '#DC2626',
    dangerBg: 'rgba(254, 226, 226, 0.85)',
  },
  gradients: {
    emeraldTeal: ['#059669', '#14B8A6'] as const,
    purpleMagenta: ['#7C3AED', '#EC4899'] as const,
    royalCyan: ['#2563EB', '#06B6D4'] as const,
    darkAssistant: ['#0F172A', '#1E293B'] as const,
  },
  radii: {
    bento: 26,
    bentoLarge: 28,
    input: 16,
    pill: 9999,
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 28,
  },
  shadows: {
    bento: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.06,
      shadowRadius: 24,
      elevation: 4,
    },
  },
};
