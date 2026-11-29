import React, { type ComponentRef, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Check, CornerDownRight, Pin, Repeat, Trash2 } from "lucide-react-native";
import { NativeCheckbox } from "./NativeCheckbox";
import type { Category, Task } from "@/src/types/task";
import type { ThemeConfig } from "@/src/types/theme";

interface TaskRowProps {
  task: Task;
  category?: Category;
  priorityColor?: string;
  themeConfig?: ThemeConfig;
  onToggle: (taskId: string) => void;
  onDelete?: (taskId: string) => void;
  onSelect: (task: Task) => void;
  darkMode: boolean;
  isLast?: boolean;
}

/**
 * Fila de tarea estilo iOS Inset Grouped List con gestos Swipe.
 * Deslizar derecha: completar | Deslizar izquierda: eliminar.
 */
export function TaskRow({
  task,
  category,
  priorityColor,
  themeConfig,
  onToggle,
  onDelete,
  onSelect,
  darkMode,
  isLast = false,
}: TaskRowProps) {
  const swipeRef = useRef<ComponentRef<typeof ReanimatedSwipeable>>(null);
  const completedSubs = task.subtasks.filter((s) => s.done).length;
  const totalSubs = task.subtasks.length;

  const borderClass = !isLast
    ? darkMode
      ? "border-b border-zinc-800/80"
      : "border-b border-zinc-200/80"
    : "";

  const titleClass = task.completed
    ? darkMode
      ? "line-through text-zinc-500 font-normal"
      : "line-through text-zinc-400 font-normal"
    : darkMode
      ? "text-zinc-100 font-medium"
      : "text-zinc-900 font-medium";

  const bgColor = darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]";

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      layout={LinearTransition.duration(200)}
    >
      <ReanimatedSwipeable
        ref={swipeRef}
        friction={2}
        leftThreshold={60}
        rightThreshold={60}
        containerStyle={{
          borderRadius:
            themeConfig && themeConfig.id !== "default" && !themeConfig.grouped
              ? themeConfig.cardRadius
              : 0,
          overflow: "hidden",
          marginBottom:
            themeConfig && themeConfig.id !== "default" && !themeConfig.grouped
              ? 8
              : 0,
        }}
        onSwipeableOpen={(direction) => {
          swipeRef.current?.close();
          if (direction === "left") {
            onToggle(task.id);
          } else if (direction === "right" && onDelete) {
            onDelete(task.id);
          }
        }}
        renderLeftActions={() => (
          <View className="bg-emerald-500/15 justify-center px-5">
            <Check size={18} color="#10B981" strokeWidth={2.5} />
          </View>
        )}
        renderRightActions={() =>
          onDelete ? (
            <Pressable
              onPress={() => {
                swipeRef.current?.close();
                onDelete(task.id);
              }}
              className="bg-rose-500/20 justify-center px-5"
            >
              <Trash2 size={18} color="#F43F5E" />
            </Pressable>
          ) : null
        }
      >
        <Pressable
          onPress={() => onSelect(task)}
          style={
            themeConfig && themeConfig.id !== "default"
              ? {
                  backgroundColor: themeConfig.cardBg,
                  borderColor: themeConfig.cardBorderColor,
                  borderWidth: themeConfig.grouped
                    ? 0
                    : themeConfig.cardBorderWidth,
                  borderRadius: themeConfig.grouped ? 0 : themeConfig.cardRadius,
                  paddingHorizontal: 14,
                }
              : undefined
          }
          className={`flex-row items-start gap-2.5 py-3.5 px-1 active:opacity-70 ${
            !themeConfig || themeConfig.id === "default" ? bgColor : ""
          } ${!themeConfig || themeConfig.id === "default" || themeConfig.grouped ? borderClass : ""}`}
        >
          <NativeCheckbox
            completed={task.completed}
            priority={task.priority}
            priorityColor={priorityColor}
            checkboxRadius={themeConfig?.checkboxRadius}
            accentColor={themeConfig?.accent}
            accentTextColor={themeConfig?.accentText}
            onToggle={() => onToggle(task.id)}
            darkMode={darkMode}
          />

          <View className="flex-1 pt-0.5">
            <View className="flex-row items-center gap-1.5">
              {task.pinned && (
                <Pin size={12} color="#F59E0B" />
              )}
              <Text className={`text-[15px] leading-5 flex-1 ${titleClass}`}>
                {task.title}
              </Text>
            </View>

            {(task.notes.length > 0 ||
              totalSubs > 0 ||
              category ||
              (task.recurrence && task.recurrence !== "none")) && (
              <View className="flex-row items-center gap-2.5 mt-1">
                {category && (
                  <View className="flex-row items-center gap-1.5">
                    <View
                      style={{ backgroundColor: category.dot }}
                      className="w-1.5 h-1.5 rounded-full"
                    />
                    <Text
                      className={`text-[12px] font-medium ${
                        darkMode ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {category.name}
                    </Text>
                  </View>
                )}

                {task.recurrence && task.recurrence !== "none" && (
                  <Repeat
                    size={11}
                    color={darkMode ? "#71717A" : "#A1A1AA"}
                  />
                )}

                {totalSubs > 0 && (
                  <View className="flex-row items-center gap-1">
                    <CornerDownRight
                      size={12}
                      color={darkMode ? "#71717A" : "#A1A1AA"}
                    />
                    <Text
                      className={`text-[12px] font-medium ${
                        darkMode ? "text-zinc-500" : "text-zinc-400"
                      }`}
                    >
                      {completedSubs}/{totalSubs}
                    </Text>
                  </View>
                )}

                {task.notes.length > 0 && totalSubs === 0 && (
                  <Text
                    numberOfLines={1}
                    className={`text-[12px] flex-1 ${
                      darkMode ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {task.notes}
                  </Text>
                )}
              </View>
            )}
          </View>

          {task.time.length > 0 && (
            <Text
              className={`text-[12px] font-medium pt-1 ${
                task.completed
                  ? "opacity-30"
                  : darkMode
                    ? "text-zinc-500"
                    : "text-zinc-400"
              }`}
            >
              {task.time}
            </Text>
          )}
        </Pressable>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}
