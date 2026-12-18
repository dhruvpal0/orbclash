import React, { createContext, useContext } from 'react';
import {
  BOARD_THEMES,
  BoardThemeSpec,
  CARD_THEMES,
  CardThemeSpec,
} from '@orbclash/shared';

export type AppColorMode = 'light' | 'dark';

export interface ThemeTokens {
  mode: AppColorMode;
  bg: string;
  surface: string;
  card: string;
  cardAlt: string;
  pillBg: string;
  border: string;
  borderStrong: string;
  cardBottomBorder: string;
  divider: string;
  text: string;
  textSoft: string;
  muted: string;
  dim: string;
  green: string;
  greenDark: string;
  greenSoft: string;
  greenBorder: string;
  blue: string;
  blueSoft: string;
  red: string;
  redSoft: string;
  emerald: string;
  amber: string;
  amberDark: string;
  amberSoft: string;
  purple: string;
  charcoal: string;
  dark: string;
  accent: string;
  badgeBg: string;
  badgeText: string;
  tabBarBg: string;
}

export const LIGHT_BASE = {
  bg: '#F6F5F0',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  cardAlt: '#EBE8DF',
  pillBg: '#E9E6DD',
  border: '#E5E2D9',
  borderStrong: '#D8D4C8',
  cardBottomBorder: '#DFDCD2',
  divider: '#EAE7DE',
  text: '#1C1B18',
  textSoft: '#3C3A35',
  muted: '#6D6A62',
  dim: '#949087',
  green: '#569D2B',
  greenDark: '#417A1E',
  greenSoft: '#ECF6E5',
  greenBorder: '#B7DE9F',
  blue: '#2563EB',
  blueSoft: '#DBEAFE',
  red: '#EF4444',
  redSoft: '#FEE2E2',
  emerald: '#10B981',
  amber: '#F59E0B',
  amberDark: '#D97706',
  amberSoft: '#FEF3C7',
  purple: '#7C3AED',
  charcoal: '#1E1D1A',
  dark: '#141B2D',
  tabBarBg: '#FBFBF8',
};

export const DARK_BASE = {
  bg: '#090D16',
  surface: '#111827',
  card: '#151E30',
  cardAlt: '#1D283E',
  pillBg: '#1B253A',
  border: '#25324C',
  borderStrong: '#334466',
  cardBottomBorder: '#0B101C',
  divider: '#1F2B42',
  text: '#F8FAFC',
  textSoft: '#CBD5E1',
  muted: '#94A3B8',
  dim: '#64748B',
  green: '#5DB12D',
  greenDark: '#3E7B1C',
  greenSoft: '#162D18',
  greenBorder: '#2C5C2A',
  blue: '#3B82F6',
  blueSoft: '#17284B',
  red: '#F87171',
  redSoft: '#3B181C',
  emerald: '#34D399',
  amber: '#FBBF24',
  amberDark: '#D97706',
  amberSoft: '#36260B',
  purple: '#A78BFA',
  charcoal: '#2A3956',
  dark: '#060911',
  tabBarBg: '#0E1422',
};

// Backwards-compatible default export for static StyleSheets
export const PALETTE = LIGHT_BASE;

export const SPACING = {
  gutter: 18,
  section: 16,
  cardPad: 16,
  radiusSm: 10,
  radiusMd: 14,
  radiusLg: 18,
  radiusXl: 22,
};

export const TACTILE_CARD = {
  backgroundColor: PALETTE.card,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: PALETTE.border,
  borderBottomWidth: 3,
  borderBottomColor: '#DFDCD2',
};

export const TACTILE_PILL = {
  backgroundColor: PALETTE.card,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: PALETTE.border,
  borderBottomWidth: 2.5,
  borderBottomColor: '#DFDCD2',
};

export function getBoardThemeById(id?: string | null): BoardThemeSpec {
  return BOARD_THEMES.find((b) => b.id === id) ?? BOARD_THEMES[0];
}

export function getCardThemeById(id?: string | null): CardThemeSpec {
  return CARD_THEMES.find((c) => c.id === id) ?? CARD_THEMES[0];
}

export function buildThemeTokens(
  mode: AppColorMode,
  cardThemeId?: string | null
): ThemeTokens {
  const base = mode === 'dark' ? DARK_BASE : LIGHT_BASE;
  const ct = getCardThemeById(cardThemeId);
  const bg = mode === 'dark' ? (ct.darkBg ?? base.bg) : (ct.lightBg ?? base.bg);
  const pillBg = mode === 'dark' ? (ct.darkPillBg ?? base.pillBg) : (ct.lightPillBg ?? base.pillBg);
  const tabBarBg = mode === 'dark' ? (ct.darkTabBg ?? base.tabBarBg) : (ct.lightTabBg ?? base.tabBarBg);
  const green = ct.primaryBtn ?? base.green;
  const greenDark = ct.primaryBtnDark ?? base.greenDark;
  const border = mode === 'dark' ? ct.darkBorder : ct.lightBorder;
  return {
    ...base,
    mode,
    bg,
    pillBg,
    tabBarBg,
    divider: border,
    green,
    greenDark,
    card: mode === 'dark' ? ct.darkCardBg : ct.lightCardBg,
    border,
    borderStrong: mode === 'dark' ? ct.darkBorder : ct.lightBottomBorder,
    cardBottomBorder: mode === 'dark' ? ct.darkBottomBorder : ct.lightBottomBorder,
    accent: ct.accentColor,
    badgeBg: mode === 'dark' ? ct.darkPillBg ?? ct.badgeBg : ct.badgeBg,
    badgeText: mode === 'dark' ? '#F8FAFC' : ct.badgeText,
  };
}

export function cardSurfaceStyle(tokens: ThemeTokens) {
  return {
    backgroundColor: tokens.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: tokens.border,
    borderBottomWidth: 3,
    borderBottomColor: tokens.cardBottomBorder,
  };
}

export interface AppThemeContextValue {
  tokens: ThemeTokens;
  colorMode: AppColorMode;
  boardTheme: BoardThemeSpec;
  cardTheme: CardThemeSpec;
  customBoardColor: string | null;
  customWallColor: string | null;
  setColorMode: (mode: AppColorMode) => void;
  toggleColorMode: () => void;
}

export const AppThemeContext = createContext<AppThemeContextValue>({
  tokens: buildThemeTokens('light', 'card-ivory'),
  colorMode: 'light',
  boardTheme: BOARD_THEMES[0],
  cardTheme: CARD_THEMES[0],
  customBoardColor: null,
  customWallColor: null,
  setColorMode: () => {},
  toggleColorMode: () => {},
});

export function useAppTheme() {
  return useContext(AppThemeContext);
}

export const PLAYER_ORB_COLORS = ['#2563EB', '#EF4444', '#10B981', '#F59E0B'];

export const CUSTOM_BOARD_COLORS = [
  { label: 'Theme Default', color: null },
  { label: 'Warm Ivory', color: '#DED9CC' },
  { label: 'Golden Oak', color: '#7C4D25' },
  { label: 'Dark Espresso', color: '#2C1811' },
  { label: 'Royal Walnut', color: '#3D1D12' },
  { label: 'Tournament Felt', color: '#064E3B' },
  { label: 'Deep Sapphire', color: '#1E3A8A' },
  { label: 'Crimson Wine', color: '#7F1D1D' },
  { label: 'Obsidian', color: '#090F1E' },
] as const;

export const CUSTOM_WALL_COLORS = [
  { label: 'Match Orb', color: null },
  { label: 'Burnished Wood', color: '#6B3410' },
  { label: 'Solar Amber', color: '#F59E0B' },
  { label: 'Electric Cyan', color: '#06B6D4' },
  { label: 'Neon Coral', color: '#F43F5E' },
  { label: 'Jade Emerald', color: '#10B981' },
  { label: 'Royal Violet', color: '#8B5CF6' },
] as const;
