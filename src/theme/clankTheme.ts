export const clankTheme = {
  colors: {
    // Deep obsidian-plum base inspired by Concilio indigo & Nexus Kronos plum
    background: '#0D0A14',
    surface: '#161122',
    surfaceElevated: '#211933',
    surfaceGlass: 'rgba(33, 25, 51, 0.78)',

    // Royal lavender / amethyst synthesized from Lavender Atelier & Nexus Kronos
    primary: '#9D6BFF',
    primaryDeep: '#7B429E',
    primarySoft: 'rgba(157, 107, 255, 0.16)',

    // Lush champagne cream from Lavender Atelier's crest
    champagne: '#EFE6D5',
    goldMuted: '#C9B38C',
    goldSoft: 'rgba(201, 179, 140, 0.14)',

    // Text hierarchy
    textPrimary: '#F7F3EC',
    textSecondary: '#B8AFC9',
    textMuted: '#7F7594',

    // Borders
    borderSubtle: 'rgba(239, 230, 213, 0.10)',
    borderAccent: 'rgba(157, 107, 255, 0.28)',

    // Status
    success: '#5ED6A6',
    warning: '#E9BA68',
    info: '#79A8FF',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 22,
    pill: 999,
  },
} as const;
