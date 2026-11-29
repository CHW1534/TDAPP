import React from "react";
import { Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import type { Priority } from "@/src/types/task";

interface NativeCheckboxProps {
  completed: boolean;
  priority: Priority;
  priorityColor?: string;
  checkboxRadius?: number;
  accentColor?: string;
  accentTextColor?: string;
  onToggle: () => void;
  darkMode: boolean;
}

const DEFAULT_PRIORITY_HEX: Record<Priority, string> = {
  high: "#F43F5E",
  medium: "#F59E0B",
  low: "#71717A",
};

/**
 * Checkbox táctil squircle (rounded-[6px]) con área mínima de 44x44pt.
 */
export function NativeCheckbox({
  completed,
  priority,
  priorityColor,
  checkboxRadius = 6,
  accentColor,
  accentTextColor,
  onToggle,
  darkMode,
}: NativeCheckboxProps) {
  const hex = priorityColor ?? DEFAULT_PRIORITY_HEX[priority];

  const completedClass = darkMode
    ? "bg-zinc-100 border-zinc-100"
    : "bg-zinc-900 border-zinc-900";

  return (
    <Pressable
      onPress={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: completed }}
      accessibilityLabel="Completar tarea"
      className="w-11 h-11 -ml-2.5 -my-2 items-center justify-center active:scale-90"
    >
      <View
        style={
          !completed
            ? {
                borderRadius: checkboxRadius,
                borderColor: hex,
                backgroundColor: priority === "low" ? "transparent" : `${hex}1A`,
              }
            : {
                borderRadius: checkboxRadius,
                ...(accentColor
                  ? { backgroundColor: accentColor, borderColor: accentColor }
                  : {}),
              }
        }
        className={`w-[22px] h-[22px] items-center justify-center border-[1.75px] ${
          completed && !accentColor ? completedClass : ""
        }`}
      >
        {completed && (
          <Check
            size={13}
            strokeWidth={3}
            color={accentTextColor ?? (darkMode ? "#09090B" : "#FFFFFF")}
          />
        )}
      </View>
    </Pressable>
  );
}
