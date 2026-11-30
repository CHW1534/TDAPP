import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  LinearTransition,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, X } from "lucide-react-native";
import type { Category, PriorityColors, Task } from "@/src/types/task";

interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
  tasks: Task[];
  categories: Category[];
  priorityColors: PriorityColors;
  onSelectTask: (taskId: string) => void;
  darkMode: boolean;
}

const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const MONTHS = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function CalendarModal({
  visible,
  onClose,
  tasks,
  categories,
  priorityColors,
  onSelectTask,
  darkMode,
}: CalendarModalProps) {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [selectedKey, setSelectedKey] = useState(() => dayKey(today));

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of tasks) {
      if (t.completed) continue;
      const d = t.dueAt ? new Date(t.dueAt) : today;
      const key = dayKey(d);
      const list = map.get(key) ?? [];
      list.push(t);
      map.set(key, list);
    }
    return map;
  }, [tasks, today]);

  const calendarDays = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [cursor]);

  const goMonth = (delta: 1 | -1) => {
    Haptics.selectionAsync().catch(() => {});
    setDirection(delta);
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
  };

  const monthSwipeGesture = Gesture.Pan()
    .activeOffsetX([-28, 28])
    .failOffsetY([-16, 16])
    .onEnd((e) => {
      if (e.translationX < -70) {
        runOnJS(goMonth)(1);
      } else if (e.translationX > 70) {
        runOnJS(goMonth)(-1);
      }
    });

  const jumpToToday = () => {
    setDirection(-1);
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedKey(dayKey(today));
  };

  const selectedTasks = tasksByDay.get(selectedKey) ?? [];
  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-500" : "text-zinc-400";
  const cardClass = darkMode
    ? "bg-zinc-900/75 border-zinc-800/80"
    : "bg-white border-zinc-200/80";

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        className={`flex-1 ${darkMode ? "bg-[#0A0A0B]" : "bg-[#FAFAFA]"}`}
        edges={["top", "bottom"]}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 pt-3 pb-4">
          <View>
            <Text className={`text-[24px] font-bold tracking-tight ${textClass}`}>
              {MONTHS[cursor.getMonth()]}
            </Text>
            <Text className={`text-[13px] font-medium ${mutedClass}`}>
              {cursor.getFullYear()}
            </Text>
          </View>

          <View className="flex-row items-center gap-1.5">
            <Pressable
              onPress={jumpToToday}
              className={`h-8 px-3 rounded-full items-center justify-center border active:opacity-70 ${
                darkMode
                  ? "border-zinc-800 bg-zinc-900"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <Text className={`text-[12px] font-semibold ${textClass}`}>
                Hoy
              </Text>
            </Pressable>
            <Pressable
              onPress={() => goMonth(-1)}
              className="w-9 h-9 rounded-full items-center justify-center active:opacity-60"
            >
              <ChevronLeft size={18} color={darkMode ? "#E4E4E7" : "#18181B"} />
            </Pressable>
            <Pressable
              onPress={() => goMonth(1)}
              className="w-9 h-9 rounded-full items-center justify-center active:opacity-60"
            >
              <ChevronRight
                size={18}
                color={darkMode ? "#E4E4E7" : "#18181B"}
              />
            </Pressable>
            <Pressable
              onPress={onClose}
              className="w-9 h-9 rounded-full items-center justify-center active:opacity-60"
            >
              <X size={18} color={darkMode ? "#A1A1AA" : "#71717A"} />
            </Pressable>
          </View>
        </View>

        {/* Tarjeta del Calendario */}
        <GestureDetector gesture={monthSwipeGesture}>
          <View
            className={`mx-4 rounded-3xl p-3.5 border max-w-[520px] w-full self-center ${cardClass}`}
          >
          <View className="flex-row mb-2">
            {WEEKDAYS.map((w) => (
              <View key={w} className="flex-1 items-center">
                <Text className={`text-[11px] font-semibold ${mutedClass}`}>
                  {w}
                </Text>
              </View>
            ))}
          </View>

          <Animated.View
            key={`${cursor.getFullYear()}-${cursor.getMonth()}`}
            entering={
              direction > 0
                ? FadeInRight.duration(220)
                : FadeInLeft.duration(220)
            }
            className="flex-row flex-wrap"
          >
            {calendarDays.map((date, idx) => {
              if (!date) {
                return (
                  <View
                    key={`empty-${idx}`}
                    style={{ width: "14.28%" }}
                    className="h-12"
                  />
                );
              }
              const key = dayKey(date);
              const isSelected = key === selectedKey;
              const isToday = key === dayKey(today);
              const dayTasks = tasksByDay.get(key) ?? [];

              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedKey(key)}
                  style={{ width: "14.28%" }}
                  className="h-12 items-center justify-center active:scale-90"
                >
                  <View
                    className={`w-9 h-9 rounded-xl items-center justify-center ${
                      isSelected
                        ? darkMode
                          ? "bg-zinc-100"
                          : "bg-zinc-900"
                        : isToday
                          ? "border border-blue-500/80 bg-blue-500/10"
                          : ""
                    }`}
                  >
                    <Text
                      className={`text-[14px] font-medium ${
                        isSelected
                          ? darkMode
                            ? "text-zinc-950 font-bold"
                            : "text-white font-bold"
                          : isToday
                            ? "text-blue-500 font-bold"
                            : textClass
                      }`}
                    >
                      {date.getDate()}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-0.5 h-2 mt-0.5">
                    {dayTasks.slice(0, 3).map((t) => (
                      <View
                        key={t.id}
                        style={{ backgroundColor: priorityColors[t.priority] }}
                        className="w-1.5 h-1.5 rounded-full"
                      />
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>
          </View>
        </GestureDetector>

        {/* Tareas del día seleccionado */}
        <ScrollView className="flex-1 px-6 mt-5">
          <Text
            className={`text-[11px] font-semibold uppercase tracking-wider mb-2.5 ${mutedClass}`}
          >
            Tareas del día ({selectedTasks.length})
          </Text>

          <Animated.View
            key={selectedKey}
            entering={FadeInDown.duration(200)}
            layout={LinearTransition.duration(180)}
          >
            {selectedTasks.length === 0 ? (
              <Text className={`text-[14px] opacity-45 py-4 ${textClass}`}>
                Sin tareas programadas para este día.
              </Text>
            ) : (
              <View className={`rounded-2xl overflow-hidden border ${cardClass}`}>
                {selectedTasks.map((t, idx) => {
                  const cat = categories.find((c) => c.id === t.categoryId);
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => {
                        onClose();
                        onSelectTask(t.id);
                      }}
                      className={`flex-row items-center justify-between px-4 py-3.5 active:opacity-60 ${
                        idx < selectedTasks.length - 1
                          ? darkMode
                            ? "border-b border-zinc-800/80"
                            : "border-b border-zinc-100"
                          : ""
                      }`}
                    >
                      <View className="flex-row items-center gap-2.5 flex-1">
                        <View
                          style={{
                            backgroundColor: priorityColors[t.priority],
                          }}
                          className="w-2 h-2 rounded-full"
                        />
                        <Text
                          numberOfLines={1}
                          className={`text-[14px] font-medium flex-1 ${textClass}`}
                        >
                          {t.title}
                        </Text>
                      </View>
                      {cat && (
                        <Text className={`text-[12px] ${mutedClass}`}>
                          {cat.name}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
