export type AppThemeId =
  | "default"
  | "grafito"
  | "indigo"
  | "apple"
  | "lavanda"
  | "obsidian"
  | "custom";

export interface ThemeConfig {
  id: AppThemeId;
  label: string;
  isDark: boolean;
  screenBg: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  cardBorderColor: string;
  cardBorderWidth: number;
  cardRadius: number;
  checkboxRadius: number;
  accent: string;
  accentText: string;
  navBg: string;
  fabRadius: number;
  grouped: boolean;
}

export const PRESET_THEMES: Record<Exclude<AppThemeId, "custom">, ThemeConfig> = {
  default: {
    id: "default",
    label: "Clásico (Default)",
    isDark: true,
    screenBg: "#0A0A0B",
    textPrimary: "#F4F4F5",
    textSecondary: "#71717A",
    cardBg: "#18181B",
    cardBorderColor: "#27272A",
    cardBorderWidth: 0,
    cardRadius: 16,
    checkboxRadius: 6,
    accent: "#F4F4F5",
    accentText: "#09090B",
    navBg: "#0A0A0B",
    fabRadius: 16,
    grouped: false,
  },
  grafito: {
    id: "grafito",
    label: "Grafito",
    isDark: true,
    screenBg: "#09090B",
    textPrimary: "#FAFAFA",
    textSecondary: "#A1A1AA",
    cardBg: "#111113",
    cardBorderColor: "#27272A",
    cardBorderWidth: 1,
    cardRadius: 10,
    checkboxRadius: 4,
    accent: "#FAFAFA",
    accentText: "#09090B",
    navBg: "#09090B",
    fabRadius: 10,
    grouped: false,
  },
  indigo: {
    id: "indigo",
    label: "Índigo Nocturno",
    isDark: true,
    screenBg: "#0F172A",
    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",
    cardBg: "#1E293B",
    cardBorderColor: "#334155",
    cardBorderWidth: 1,
    cardRadius: 16,
    checkboxRadius: 6,
    accent: "#6366F1",
    accentText: "#FFFFFF",
    navBg: "#1E293B",
    fabRadius: 16,
    grouped: false,
  },
  apple: {
    id: "apple",
    label: "Claro Agrupado",
    isDark: false,
    screenBg: "#F2F2F7",
    textPrimary: "#000000",
    textSecondary: "#6C6C70",
    cardBg: "#FFFFFF",
    cardBorderColor: "#E5E5EA",
    cardBorderWidth: 0,
    cardRadius: 14,
    checkboxRadius: 999,
    accent: "#007AFF",
    accentText: "#FFFFFF",
    navBg: "#F9F9F9",
    fabRadius: 999,
    grouped: true,
  },
  lavanda: {
    id: "lavanda",
    label: "Tonal Suave",
    isDark: false,
    screenBg: "#FEF7FF",
    textPrimary: "#1D1B20",
    textSecondary: "#49454F",
    cardBg: "#F3EDF7",
    cardBorderColor: "#E6E0E9",
    cardBorderWidth: 0,
    cardRadius: 20,
    checkboxRadius: 6,
    accent: "#6750A4",
    accentText: "#FFFFFF",
    navBg: "#F3EDF7",
    fabRadius: 18,
    grouped: false,
  },
  obsidian: {
    id: "obsidian",
    label: "Obsidian Puro",
    isDark: true,
    screenBg: "#000000",
    textPrimary: "#FAFAFA",
    textSecondary: "#8E8E93",
    cardBg: "#0D0D0F",
    cardBorderColor: "#1C1C21",
    cardBorderWidth: 1,
    cardRadius: 16,
    checkboxRadius: 999,
    accent: "#FFFFFF",
    accentText: "#000000",
    navBg: "#0D0D0F",
    fabRadius: 999,
    grouped: false,
  },
};

export const DEFAULT_CUSTOM_THEME: ThemeConfig = {
  ...PRESET_THEMES.grafito,
  id: "custom",
  label: "Personalizado",
};
