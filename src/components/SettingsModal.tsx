import React from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, X } from "lucide-react-native";
import {
  PRESET_THEMES,
  type AppThemeId,
  type ThemeConfig,
} from "@/src/types/theme";

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  theme: AppThemeId;
  customTheme: ThemeConfig;
  onSelectTheme: (theme: AppThemeId) => void;
  onSaveCustomTheme: (config: ThemeConfig) => void;
  darkMode: boolean;
}

const BG_OPTIONS = [
  { bg: "#0A0A0B", text: "#F4F4F5", muted: "#71717A", isDark: true },
  { bg: "#000000", text: "#FAFAFA", muted: "#8E8E93", isDark: true },
  { bg: "#0F172A", text: "#F8FAFC", muted: "#94A3B8", isDark: true },
  { bg: "#F2F2F7", text: "#000000", muted: "#6C6C70", isDark: false },
  { bg: "#FEF7FF", text: "#1D1B20", muted: "#49454F", isDark: false },
];

const CARD_OPTIONS = ["#111113", "#0D0D0F", "#1E293B", "#FFFFFF", "#F3EDF7"];
const ACCENT_OPTIONS = [
  { accent: "#FAFAFA", text: "#09090B" },
  { accent: "#6366F1", text: "#FFFFFF" },
  { accent: "#007AFF", text: "#FFFFFF" },
  { accent: "#6750A4", text: "#FFFFFF" },
  { accent: "#10B981", text: "#FFFFFF" },
  { accent: "#F43F5E", text: "#FFFFFF" },
];

export function SettingsModal({
  visible,
  onClose,
  theme,
  customTheme,
  onSelectTheme,
  onSaveCustomTheme,
  darkMode,
}: SettingsModalProps) {
  const activeConfig =
    theme === "custom" ? customTheme : PRESET_THEMES[theme];
  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-500" : "text-zinc-400";
  const cardClass = darkMode
    ? "bg-zinc-900/70 border-zinc-800/80"
    : "bg-white border-zinc-200/80";

  const presetKeys = Object.keys(PRESET_THEMES) as Exclude<
    AppThemeId,
    "custom"
  >[];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        style={{ backgroundColor: activeConfig.screenBg }}
        className="flex-1 px-6 pt-4"
        edges={["top", "bottom"]}
      >
        <View className="flex-row items-center justify-between pb-4">
          <Text className={`text-[24px] font-bold tracking-tight ${textClass}`}>
            Configuración
          </Text>
          <Pressable
            onPress={onClose}
            className="w-9 h-9 rounded-full items-center justify-center active:opacity-60"
          >
            <X size={20} color={darkMode ? "#A1A1AA" : "#71717A"} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mb-3 ${mutedClass}`}
          >
            Temas del sistema
          </Text>

          <View className={`rounded-2xl overflow-hidden border ${cardClass}`}>
            {presetKeys.map((key, idx) => {
              const item = PRESET_THEMES[key];
              const active = theme === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => onSelectTheme(key)}
                  className={`flex-row items-center justify-between px-4 py-3.5 active:opacity-70 ${
                    idx < presetKeys.length - 1
                      ? darkMode
                        ? "border-b border-zinc-800/80"
                        : "border-b border-zinc-100"
                      : ""
                  }`}
                >
                  <View className="flex-row items-center gap-3">
                    <View
                      style={{ backgroundColor: item.screenBg }}
                      className="w-6 h-6 rounded-full border border-zinc-500/30 items-center justify-center"
                    >
                      <View
                        style={{ backgroundColor: item.accent }}
                        className="w-2.5 h-2.5 rounded-full"
                      />
                    </View>
                    <Text className={`text-[15px] font-medium ${textClass}`}>
                      {item.label}
                    </Text>
                  </View>

                  {active && (
                    <Check size={18} color="#3B82F6" strokeWidth={2.5} />
                  )}
                </Pressable>
              );
            })}
          </View>

          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mt-7 mb-3 ${mutedClass}`}
          >
            Crear tema personalizado
          </Text>

          <View className={`rounded-2xl p-4 border gap-4 ${cardClass}`}>
            <View className="flex-row items-center justify-between">
              <Text className={`text-[14px] font-semibold ${textClass}`}>
                Personalizado
              </Text>
              {theme === "custom" && (
                <Check size={16} color="#3B82F6" strokeWidth={2.5} />
              )}
            </View>

            <View className="gap-2">
              <Text className={`text-[12px] font-medium ${mutedClass}`}>
                Fondo
              </Text>
              <View className="flex-row gap-2.5">
                {BG_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.bg}
                    onPress={() =>
                      onSaveCustomTheme({
                        ...customTheme,
                        screenBg: opt.bg,
                        navBg: opt.bg,
                        textPrimary: opt.text,
                        textSecondary: opt.muted,
                        isDark: opt.isDark,
                      })
                    }
                    style={{ backgroundColor: opt.bg }}
                    className={`w-7 h-7 rounded-full border ${
                      customTheme.screenBg === opt.bg
                        ? "border-blue-500 border-2"
                        : "border-zinc-500/40"
                    }`}
                  />
                ))}
              </View>
            </View>

            <View className="gap-2">
              <Text className={`text-[12px] font-medium ${mutedClass}`}>
                Tarjetas
              </Text>
              <View className="flex-row gap-2.5">
                {CARD_OPTIONS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() =>
                      onSaveCustomTheme({ ...customTheme, cardBg: c })
                    }
                    style={{ backgroundColor: c }}
                    className={`w-7 h-7 rounded-full border ${
                      customTheme.cardBg === c
                        ? "border-blue-500 border-2"
                        : "border-zinc-500/40"
                    }`}
                  />
                ))}
              </View>
            </View>

            <View className="gap-2">
              <Text className={`text-[12px] font-medium ${mutedClass}`}>
                Acento
              </Text>
              <View className="flex-row gap-2.5">
                {ACCENT_OPTIONS.map((a) => (
                  <Pressable
                    key={a.accent}
                    onPress={() =>
                      onSaveCustomTheme({
                        ...customTheme,
                        accent: a.accent,
                        accentText: a.text,
                      })
                    }
                    style={{ backgroundColor: a.accent }}
                    className={`w-7 h-7 rounded-full border ${
                      customTheme.accent === a.accent
                        ? "border-blue-500 border-2"
                        : "border-zinc-500/40"
                    }`}
                  />
                ))}
              </View>
            </View>

            <View className="gap-2">
              <Text className={`text-[12px] font-medium ${mutedClass}`}>
                Estilo de bordes
              </Text>
              <View className="flex-row gap-2">
                {[
                  { label: "Bordes 10px", radius: 10, border: 1, cb: 4 },
                  { label: "Suave 18px", radius: 18, border: 0, cb: 999 },
                ].map((st) => (
                  <Pressable
                    key={st.label}
                    onPress={() =>
                      onSaveCustomTheme({
                        ...customTheme,
                        cardRadius: st.radius,
                        fabRadius: st.radius,
                        cardBorderWidth: st.border,
                        checkboxRadius: st.cb,
                      })
                    }
                    className={`flex-1 h-9 rounded-lg items-center justify-center border ${
                      customTheme.cardRadius === st.radius
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-zinc-500/25"
                    }`}
                  >
                    <Text className={`text-[12px] font-medium ${textClass}`}>
                      {st.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
