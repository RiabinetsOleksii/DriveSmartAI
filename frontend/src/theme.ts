import { createTheme, type PaletteMode } from '@mui/material/styles'

export interface AppDesignTokens {
  background: string
  surface: string
  surfaceElevated: string
  surfaceMuted: string
  border: string
  textPrimary: string
  textSecondary: string
  primary: string
  primaryText: string
  accent: string
  accentText: string
  success: string
  warning: string
  error: string
  cardGradient: string
  heroGradient: string
  inputBackground: string
  inputBorder: string
  hoverBackground: string
  accentSoft: string
  accentBorder: string
  primarySoft: string
  successSoft: string
  errorSoft: string
  progressTrack: string
  chartActive: string
  headerBackground: string
  heroText: string
  heroTextSecondary: string
  heroSurface: string
  heroSurfaceMuted: string
  heroBorder: string
  heroAccentBorder: string
  heroAccentSoft: string
  heroCtaGradient: string
  heroCtaHover: string
  heroCtaText: string
  homeAccentGlow: string
  homePrimaryGlow: string
  gridLine: string
  shadows: {
    card: string
    elevated: string
    focus: string
  }
}

declare module '@mui/material/styles' {
  interface Palette {
    app: AppDesignTokens
  }

  interface PaletteOptions {
    app?: AppDesignTokens
  }
}

function getDesignTokens(dark: boolean): AppDesignTokens {
  return dark
    ? {
        background: '#080C14',
        surface: '#101722',
        surfaceElevated: '#151E2B',
        surfaceMuted: '#1C2635',
        border: 'rgba(241,245,249,0.12)',
        textPrimary: '#F1F5F9',
        textSecondary: '#94A3B8',
        primary: '#3867FF',
        primaryText: '#9AB0FF',
        accent: '#00D6B2',
        accentText: '#00D6B2',
        success: '#00D6B2',
        warning: '#F5B84B',
        error: '#FF6B7A',
        cardGradient: 'linear-gradient(145deg, rgba(28,38,53,0.72), rgba(16,23,34,0.94))',
        heroGradient: 'linear-gradient(145deg, #182735, #0C1520 78%)',
        inputBackground: '#0B111B',
        inputBorder: '#64748B',
        hoverBackground: 'rgba(148,163,184,0.10)',
        accentSoft: 'rgba(0,214,178,0.12)',
        accentBorder: 'rgba(0,214,178,0.42)',
        primarySoft: 'rgba(56,103,255,0.15)',
        successSoft: 'rgba(0,214,178,0.10)',
        errorSoft: 'rgba(255,107,122,0.10)',
        progressTrack: 'rgba(255,255,255,0.10)',
        chartActive: 'linear-gradient(180deg, #00D6B2, rgba(0,214,178,0.28))',
        headerBackground: 'rgba(8,12,20,0.90)',
        heroText: '#F1F5F9',
        heroTextSecondary: '#B9C9D4',
        heroSurface: 'rgba(9,20,30,0.91)',
        heroSurfaceMuted: 'rgba(109,145,167,0.08)',
        heroBorder: 'rgba(185,218,230,0.16)',
        heroAccentBorder: 'rgba(0,214,178,0.68)',
        heroAccentSoft: 'rgba(0,214,178,0.12)',
        heroCtaGradient: 'linear-gradient(105deg, #48E4D0, #00C9AD)',
        heroCtaHover: 'linear-gradient(105deg, #68EBD9, #12D8BB)',
        heroCtaText: '#06151A',
        homeAccentGlow: 'rgba(0,214,178,0.11)',
        homePrimaryGlow: 'rgba(56,103,255,0.10)',
        gridLine: 'rgba(110,150,178,0.035)',
        shadows: {
          card: '0 8px 24px rgba(0,0,0,0.18)',
          elevated: '0 18px 52px rgba(0,0,0,0.25)',
          focus: '0 0 0 3px rgba(0,214,178,0.24)',
        },
      }
    : {
        background: '#F4F7FB',
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        surfaceMuted: '#E8EEF5',
        border: '#D7E0EB',
        textPrimary: '#0F172A',
        textSecondary: '#475569',
        primary: '#3867FF',
        primaryText: '#274BC4',
        accent: '#008F80',
        accentText: '#00796B',
        success: '#00796B',
        warning: '#9A5B00',
        error: '#B42318',
        cardGradient: 'linear-gradient(145deg, #FFFFFF, #F8FAFD)',
        heroGradient: 'linear-gradient(145deg, #182735, #0C1520 78%)',
        inputBackground: '#F8FAFC',
        inputBorder: '#64748B',
        hoverBackground: 'rgba(56,103,255,0.07)',
        accentSoft: 'rgba(0,143,128,0.10)',
        accentBorder: 'rgba(0,143,128,0.34)',
        primarySoft: 'rgba(56,103,255,0.10)',
        successSoft: 'rgba(0,121,107,0.09)',
        errorSoft: 'rgba(180,35,24,0.08)',
        progressTrack: 'rgba(15,23,42,0.10)',
        chartActive: 'linear-gradient(180deg, #008F80, rgba(0,143,128,0.35))',
        headerBackground: 'rgba(244,247,251,0.92)',
        heroText: '#F1F5F9',
        heroTextSecondary: '#B9C9D4',
        heroSurface: 'rgba(9,20,30,0.91)',
        heroSurfaceMuted: 'rgba(109,145,167,0.08)',
        heroBorder: 'rgba(185,218,230,0.16)',
        heroAccentBorder: 'rgba(0,214,178,0.68)',
        heroAccentSoft: 'rgba(0,214,178,0.12)',
        heroCtaGradient: 'linear-gradient(105deg, #3867FF, #274BC4)',
        heroCtaHover: 'linear-gradient(105deg, #4B78FF, #3867FF)',
        heroCtaText: '#FFFFFF',
        homeAccentGlow: 'rgba(0,143,128,0.07)',
        homePrimaryGlow: 'rgba(56,103,255,0.06)',
        gridLine: 'rgba(71,85,105,0.045)',
        shadows: {
          card: '0 4px 16px rgba(15,23,42,0.06)',
          elevated: '0 16px 40px rgba(15,23,42,0.12)',
          focus: '0 0 0 3px rgba(0,121,107,0.20)',
        },
      }
}

export function getInitialThemeMode(): PaletteMode {
  const saved = window.localStorage.getItem('drivesmart-theme')
  if (saved === 'light' || saved === 'dark') return saved
  return 'dark'
}

export function createAppTheme(mode: PaletteMode) {
  const dark = mode === 'dark'
  const app = getDesignTokens(dark)

  return createTheme({
    palette: {
      mode,
      primary: { main: app.primary, light: app.primaryText, dark: '#274BC4' },
      secondary: { main: app.accentText, light: app.accent, dark: dark ? '#009A80' : '#00695C' },
      background: { default: app.background, paper: app.surface },
      text: { primary: app.textPrimary, secondary: app.textSecondary },
      divider: app.border,
      error: { main: app.error },
      warning: { main: app.warning },
      success: { main: app.success },
      app,
    },
    typography: {
      fontFamily: '"Inter", "Manrope", "Segoe UI", system-ui, sans-serif',
      h1: { fontWeight: 700, letterSpacing: '-0.035em' },
      h2: { fontWeight: 700, letterSpacing: '-0.03em' },
      h3: { fontWeight: 700, letterSpacing: '-0.025em' },
      h4: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none' },
      body1: { fontWeight: 400 },
      body2: { fontWeight: 400 },
    },
    shape: { borderRadius: 16 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': {
            colorScheme: mode,
            '--ds-background': app.background,
            '--ds-surface': app.surface,
            '--ds-surface-elevated': app.surfaceElevated,
            '--ds-surface-muted': app.surfaceMuted,
            '--ds-border': app.border,
            '--ds-text-primary': app.textPrimary,
            '--ds-text-secondary': app.textSecondary,
            '--ds-primary': app.primary,
            '--ds-primary-text': app.primaryText,
            '--ds-accent': app.accent,
            '--ds-accent-text': app.accentText,
            '--ds-success': app.success,
            '--ds-warning': app.warning,
            '--ds-error': app.error,
            '--ds-card-gradient': app.cardGradient,
            '--ds-hero-gradient': app.heroGradient,
            '--ds-input-background': app.inputBackground,
            '--ds-input-border': app.inputBorder,
            '--ds-hover-background': app.hoverBackground,
            '--ds-accent-soft': app.accentSoft,
            '--ds-accent-border': app.accentBorder,
            '--ds-primary-soft': app.primarySoft,
            '--ds-success-soft': app.successSoft,
            '--ds-error-soft': app.errorSoft,
            '--ds-progress-track': app.progressTrack,
            '--ds-chart-active': app.chartActive,
            '--ds-header-background': app.headerBackground,
            '--ds-hero-text': app.heroText,
            '--ds-hero-text-secondary': app.heroTextSecondary,
            '--ds-hero-surface': app.heroSurface,
            '--ds-hero-surface-muted': app.heroSurfaceMuted,
            '--ds-hero-border': app.heroBorder,
            '--ds-hero-accent-border': app.heroAccentBorder,
            '--ds-hero-accent-soft': app.heroAccentSoft,
            '--ds-hero-cta-gradient': app.heroCtaGradient,
            '--ds-hero-cta-hover': app.heroCtaHover,
            '--ds-hero-cta-text': app.heroCtaText,
            '--ds-home-accent-glow': app.homeAccentGlow,
            '--ds-home-primary-glow': app.homePrimaryGlow,
            '--ds-grid-line': app.gridLine,
            '--ds-shadow-card': app.shadows.card,
            '--ds-shadow-elevated': app.shadows.elevated,
            '--ds-shadow-focus': app.shadows.focus,
          },
          html: { minWidth: 320, scrollBehavior: 'smooth' },
          body: { minWidth: 320, minHeight: '100vh' },
          '::selection': { background: app.primary, color: '#FFFFFF' },
        },
      },
      MuiAppBar: {
        styleOverrides: { root: { backgroundImage: 'none', backdropFilter: 'blur(16px)' } },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${app.border}`,
            backgroundColor: app.surface,
            backgroundImage: 'none',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: app.inputBackground,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: app.inputBorder },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: app.accentText },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: app.primary },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: 'transform 180ms ease, border-color 180ms ease, background-color 180ms ease',
            '&:focus-visible': { outline: `2px solid ${app.accentText}`, outlineOffset: 3 },
            '&.MuiButton-colorPrimary.MuiButton-text, &.MuiButton-colorPrimary.MuiButton-outlined': {
              color: app.primaryText,
            },
            '&.MuiButton-colorPrimary.MuiButton-outlined': {
              borderColor: app.primaryText,
              '&:hover': { borderColor: app.primaryText, backgroundColor: app.primarySoft },
            },
          },
        },
      },
      MuiLink: {
        styleOverrides: {
          root: { color: app.primaryText },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            '&.MuiChip-colorPrimary.MuiChip-outlined': {
              color: app.primaryText,
              borderColor: app.primaryText,
            },
          },
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 999, backgroundColor: app.progressTrack } },
      },
    },
  })
}
