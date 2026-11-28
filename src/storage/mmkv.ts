import { createMMKV } from "react-native-mmkv";
import * as Crypto from "expo-crypto";
import type { PriorityColors } from "@/src/types/task";
import {
  DEFAULT_CUSTOM_THEME,
  type AppThemeId,
  type ThemeConfig,
} from "@/src/types/theme";

export const storage = createMMKV({ id: "tdapp-prefs" });

const DEFAULT_PRIORITY_COLORS: PriorityColors = {
  high: "#F43F5E",
  medium: "#F59E0B",
  low: "#71717A",
};

export const prefs = {
  getDarkMode: (): boolean => {
    const val = storage.getBoolean("darkMode");
    return val ?? true;
  },
  setDarkMode: (value: boolean): void => {
    storage.set("darkMode", value);
  },
  getHasSeenWelcome: (): boolean => {
    return storage.getBoolean("hasSeenWelcome") ?? false;
  },
  setHasSeenWelcome: (value: boolean): void => {
    storage.set("hasSeenWelcome", value);
  },
  getPriorityColors: (): PriorityColors => {
    const raw = storage.getString("priorityColors");
    if (!raw) return DEFAULT_PRIORITY_COLORS;
    try {
      return { ...DEFAULT_PRIORITY_COLORS, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_PRIORITY_COLORS;
    }
  },
  setPriorityColors: (colors: PriorityColors): void => {
    storage.set("priorityColors", JSON.stringify(colors));
  },
  getTheme: (): AppThemeId => {
    const val = storage.getString("appThemeId") as AppThemeId | undefined;
    return val ?? "default";
  },
  setTheme: (theme: AppThemeId): void => {
    storage.set("appThemeId", theme);
  },
  getCustomTheme: (): ThemeConfig => {
    const raw = storage.getString("customTheme");
    if (!raw) return DEFAULT_CUSTOM_THEME;
    try {
      return { ...DEFAULT_CUSTOM_THEME, ...JSON.parse(raw), id: "custom" };
    } catch {
      return DEFAULT_CUSTOM_THEME;
    }
  },
  setCustomTheme: (config: ThemeConfig): void => {
    storage.set("customTheme", JSON.stringify(config));
  },
  getDeviceId: (): string => {
    const existing = storage.getString("deviceId");
    if (existing) return existing;
    const generated = Crypto.randomUUID();
    storage.set("deviceId", generated);
    return generated;
  },
};
