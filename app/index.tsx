import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeIn, runOnJS } from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useShareIntent } from "expo-share-intent";
import {
  Calendar,
  ChevronRight,
  Inbox,
  Layers,
  Mic,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  X,
} from "lucide-react-native";
import { useTaskStore } from "@/src/store/useTaskStore";
import { sendTestNotification } from "@/src/services/notifications";
import { prefs } from "@/src/storage/mmkv";
import { TaskRow } from "@/src/components/TaskRow";
import { CategoryFilterBar } from "@/src/components/CategoryFilterBar";
import { CreateTaskSheet } from "@/src/components/CreateTaskSheet";
import { CreateCategorySheet } from "@/src/components/CreateCategorySheet";
import { CalendarModal } from "@/src/components/CalendarModal";
import { SettingsModal } from "@/src/components/SettingsModal";
import { VoiceNoteModal } from "@/src/components/VoiceNoteModal";
import { WelcomeScreen } from "@/src/components/WelcomeScreen";
import {
  COLOR_PALETTE,
  type AppTab,
  type Priority,
} from "@/src/types/task";
import { PRESET_THEMES } from "@/src/types/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { voice, create } = useLocalSearchParams<{
    voice?: string;
    create?: string;
  }>();
  const [showWelcome, setShowWelcome] = useState(() => !prefs.getHasSeenWelcome());
  const [isCreateOpen, setIsCreateOpen] = useState(() => create === "1");
  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(
    () => voice === "1"
  );
  const [isSearchActive, setIsSearchActive] = useState(false);

  const {
    tasks,
    categories,
    priorityColors,
    darkMode,
    theme,
    customTheme,
    activeTab,
    selectedCategory,
    searchQuery,
    toggleDarkMode,
    setTheme,
    setCustomTheme,
    setActiveTab,
    setSelectedCategory,
    setSearchQuery,
    setPriorityColor,
    setCategoryColor,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleTask,
    deleteTask,
    clearCompleted,
    addTask,
  } = useTaskStore();

  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent();

  useEffect(() => {
    if (!hasShareIntent || !shareIntent?.text) return;
    const raw = shareIntent.text.trim();
    if (!raw) {
      resetShareIntent();
      return;
    }
    const lines = raw.split("\n").filter((l) => l.trim().length > 0);
    const title = (lines[0] ?? raw).slice(0, 80);
    const notes = lines.length > 1 ? lines.slice(1).join("\n") : "";
    addTask({ title, notes, section: "today" });
    resetShareIntent();
  }, [hasShareIntent, shareIntent, addTask, resetShareIntent]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (activeTab === "today" && task.section !== "today") return false;
      if (activeTab === "quick" && task.title !== "Nota rápida") return false;
      if (activeTab === "upcoming" && task.section !== "upcoming") return false;
      if (selectedCategory !== "all" && task.categoryId !== selectedCategory) {
        return false;
      }
      if (
        q.length > 0 &&
        !task.title.toLowerCase().includes(q) &&
        !task.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, activeTab, selectedCategory, searchQuery]);

  const pendingTasks = useMemo(
    () =>
      filteredTasks
        .filter((t) => !t.completed)
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))),
    [filteredTasks]
  );
  const completedTasks = useMemo(
    () => filteredTasks.filter((t) => t.completed),
    [filteredTasks]
  );

  const stats = useMemo(() => {
    const todayTasks = tasks.filter((t) => t.section === "today");
    return {
      completedToday: todayTasks.filter((t) => t.completed).length,
      totalToday: todayTasks.length,
      upcomingCount: tasks.filter(
        (t) => t.section === "upcoming" && !t.completed
      ).length,
    };
  }, [tasks]);

  const getCategoryById = (id: string) =>
    categories.find((c) => c.id === id);

  const textClass = darkMode ? "text-zinc-100" : "text-zinc-900";
  const mutedClass = darkMode ? "text-zinc-500" : "text-zinc-400";

  const tabs: { id: AppTab; label: string; icon: typeof Inbox; badge?: number }[] =
    [
      { id: "today", label: "Hoy", icon: Inbox },
      { id: "quick", label: "Rápidas", icon: Mic },
      {
        id: "upcoming",
        label: "Próximos",
        icon: Calendar,
        badge: stats.upcomingCount,
      },
      { id: "lists", label: "Listas", icon: Layers },
    ];

  const categoryOrder = useMemo(
    () => ["all", ...categories.map((c) => c.id)],
    [categories]
  );

  const stepCategory = (delta: 1 | -1) => {
    if (activeTab === "lists") return;
    const idx = categoryOrder.indexOf(selectedCategory);
    const next = categoryOrder[idx + delta];
    if (!next) return;
    Haptics.selectionAsync().catch(() => {});
    setSelectedCategory(next);
  };

  const categorySwipeGesture = Gesture.Pan()
    .activeOffsetX([-52, 52])
    .failOffsetY([-16, 16])
    .onEnd((e) => {
      if (e.translationX < -80) {
        runOnJS(stepCategory)(1);
      } else if (e.translationX > 80) {
        runOnJS(stepCategory)(-1);
      }
    });

  if (showWelcome) {
    return (
      <WelcomeScreen
        onStart={() => {
          prefs.setHasSeenWelcome(true);
          setShowWelcome(false);
        }}
        darkMode={darkMode}
      />
    );
  }

  const activeTheme =
    theme === "custom" ? customTheme : PRESET_THEMES[theme];

  return (
    <SafeAreaView
      style={{ backgroundColor: activeTheme.screenBg }}
      className="flex-1"
      edges={["top", "bottom"]}
    >
      {/* HEADER EDITORIAL */}
      <View className="px-6 pt-3 pb-2">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => setShowWelcome(true)}>
            <Text className={`text-[12px] font-semibold ${mutedClass}`}>
              SÁB, 28 NOV
            </Text>
          </Pressable>

          <View className="flex-row items-center gap-1">
            <Pressable
              onPress={() => {
                if (isSearchActive) setSearchQuery("");
                setIsSearchActive(!isSearchActive);
              }}
              accessibilityLabel="Buscar"
              className={`w-9 h-9 rounded-full items-center justify-center ${
                isSearchActive ? "bg-blue-500/10" : ""
              }`}
            >
              <Search
                size={18}
                color={
                  isSearchActive
                    ? "#3B82F6"
                    : darkMode
                      ? "#A1A1AA"
                      : "#71717A"
                }
              />
            </Pressable>

            <Pressable
              onPress={toggleDarkMode}
              accessibilityLabel="Cambiar apariencia"
              className="w-9 h-9 rounded-full items-center justify-center"
            >
              {darkMode ? (
                <Sun size={18} color="#A1A1AA" />
              ) : (
                <Moon size={18} color="#71717A" />
              )}
            </Pressable>

            <Pressable
              onPress={() => setIsSettingsOpen(true)}
              accessibilityLabel="Configuración"
              className="w-9 h-9 rounded-full items-center justify-center"
            >
              <Settings size={18} color={darkMode ? "#A1A1AA" : "#71717A"} />
            </Pressable>
          </View>
        </View>

        <View className="flex-row items-baseline justify-between mt-1">
          <Pressable
            onPress={() => {
              if (activeTab === "today") setIsCalendarOpen(true);
            }}
            className="flex-row items-center gap-2 active:opacity-70"
          >
            <Text className={`text-[32px] font-bold tracking-tight ${textClass}`}>
              {activeTab === "today" && "Hoy"}
              {activeTab === "quick" && "Rápidas"}
              {activeTab === "upcoming" && "Próximos"}
              {activeTab === "lists" && "Listas"}
            </Text>
            {activeTab === "today" && (
              <Calendar size={18} color={darkMode ? "#71717A" : "#A1A1AA"} />
            )}
          </Pressable>

          {activeTab === "today" && stats.totalToday > 0 && (
            <Text className={`text-[13px] font-medium ${mutedClass}`}>
              {stats.completedToday}/{stats.totalToday} hechas
            </Text>
          )}
        </View>

        {isSearchActive && (
          <View className="mt-3 relative justify-center">
            <TextInput
              autoFocus
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Filtrar tareas..."
              placeholderTextColor={darkMode ? "#71717A" : "#A1A1AA"}
              className={`h-9 px-3.5 pr-9 rounded-xl text-[14px] ${
                darkMode
                  ? "bg-zinc-900 text-zinc-100"
                  : "bg-zinc-200/70 text-zinc-900"
              }`}
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => setSearchQuery("")}
                className="absolute right-2.5"
              >
                <X size={16} color={darkMode ? "#71717A" : "#71717A"} />
              </Pressable>
            )}
          </View>
        )}

        {activeTab !== "lists" && (
          <CategoryFilterBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelect={setSelectedCategory}
            darkMode={darkMode}
          />
        )}
      </View>

      {/* LISTA PRINCIPAL */}
      <GestureDetector gesture={categorySwipeGesture}>
        <ScrollView
          className="flex-1 px-6 pt-2"
        contentContainerStyle={{ paddingBottom: 112 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Animated.View
          key={`${activeTab}-${selectedCategory}`}
          entering={FadeIn.duration(200)}
        >
        {activeTab === "lists" ? (
          <View className="gap-7 mt-2">
            <View
              className={`rounded-2xl overflow-hidden border ${
                darkMode
                  ? "bg-zinc-900/60 border-zinc-800/80"
                  : "bg-white border-zinc-200/80"
              }`}
            >
              {categories.map((cat, idx) => {
                const count = tasks.filter(
                  (t) => t.categoryId === cat.id && !t.completed
                ).length;
                const isLast = idx === categories.length - 1;
                return (
                  <View
                    key={cat.id}
                    className={`px-4 py-3.5 ${
                      !isLast
                        ? darkMode
                          ? "border-b border-zinc-800/80"
                          : "border-b border-zinc-100"
                        : ""
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <Pressable
                        onPress={() => {
                          setSelectedCategory(cat.id);
                          setActiveTab("today");
                        }}
                        className="flex-row items-center gap-3 flex-1 active:opacity-60"
                      >
                        <View
                          style={{ backgroundColor: cat.dot }}
                          className="w-3 h-3 rounded-full"
                        />
                        <TextInput
                          defaultValue={cat.name}
                          onEndEditing={(e) => {
                            const next = e.nativeEvent.text.trim();
                            if (next && next !== cat.name) {
                              updateCategory(cat.id, { name: next });
                            }
                          }}
                          className={`text-[15px] font-medium flex-1 ${textClass}`}
                        />
                      </Pressable>
                      <View className="flex-row items-center gap-3">
                        <Text className={`text-[14px] opacity-50 ${textClass}`}>
                          {count}
                        </Text>
                        <Pressable
                          onPress={() => deleteCategory(cat.id)}
                          hitSlop={8}
                          accessibilityLabel={`Eliminar ${cat.name}`}
                          className="opacity-50 active:opacity-100"
                        >
                          <Trash2 size={15} color="#F43F5E" />
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setSelectedCategory(cat.id);
                            setActiveTab("today");
                          }}
                          hitSlop={8}
                          className="opacity-50"
                        >
                          <ChevronRight
                            size={16}
                            color={darkMode ? "#E4E4E7" : "#18181B"}
                          />
                        </Pressable>
                      </View>
                    </View>

                    <View className="flex-row items-center gap-2.5 mt-2.5 pl-6">
                      {COLOR_PALETTE.map((hex) => (
                        <Pressable
                          key={hex}
                          onPress={() => setCategoryColor(cat.id, hex)}
                          style={{ backgroundColor: hex }}
                          className={`w-5 h-5 rounded-full ${
                            cat.dot === hex
                              ? darkMode
                                ? "border-2 border-white"
                                : "border-2 border-zinc-900"
                              : "opacity-55"
                          }`}
                        />
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            <View>
              <Text
                className={`text-[11px] font-semibold uppercase tracking-wider mb-2 px-1 ${mutedClass}`}
              >
                Colores de prioridad
              </Text>
              <View
                className={`rounded-2xl overflow-hidden border ${
                  darkMode
                    ? "bg-zinc-900/60 border-zinc-800/80"
                    : "bg-white border-zinc-200/80"
                }`}
              >
                {(
                  [
                    { key: "high", label: "Prioridad Alta" },
                    { key: "medium", label: "Prioridad Media" },
                    { key: "low", label: "Prioridad Normal" },
                  ] as { key: Priority; label: string }[]
                ).map((item, idx) => (
                  <View
                    key={item.key}
                    className={`px-4 py-3.5 ${
                      idx < 2
                        ? darkMode
                          ? "border-b border-zinc-800/80"
                          : "border-b border-zinc-100"
                        : ""
                    }`}
                  >
                    <View className="flex-row items-center gap-2.5 mb-2.5">
                      <View
                        style={{ backgroundColor: priorityColors[item.key] }}
                        className="w-3 h-3 rounded-[4px]"
                      />
                      <Text className={`text-[14px] font-medium ${textClass}`}>
                        {item.label}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2.5 pl-5">
                      {COLOR_PALETTE.map((hex) => (
                        <Pressable
                          key={hex}
                          onPress={() => setPriorityColor(item.key, hex)}
                          style={{ backgroundColor: hex }}
                          className={`w-5 h-5 rounded-full ${
                            priorityColors[item.key] === hex
                              ? darkMode
                                ? "border-2 border-white"
                                : "border-2 border-zinc-900"
                              : "opacity-55"
                          }`}
                        />
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {__DEV__ && (
              <Pressable
                onPress={() => {
                  sendTestNotification().catch(() => {});
                }}
                className={`h-11 rounded-2xl items-center justify-center border active:opacity-70 ${
                  darkMode
                    ? "bg-zinc-900/60 border-zinc-800/80"
                    : "bg-white border-zinc-200/80"
                }`}
              >
                <Text className={`text-[14px] font-medium ${textClass}`}>
                  Probar notificación (en 2s)
                </Text>
              </Pressable>
            )}
          </View>
        ) : pendingTasks.length === 0 && completedTasks.length === 0 ? (
          <View className="h-64 items-center justify-center">
            <Text className={`text-[15px] font-medium opacity-40 ${textClass}`}>
              Sin tareas pendientes
            </Text>
          </View>
        ) : (
          <View>
            {pendingTasks.map((task, idx) => (
              <TaskRow
                key={task.id}
                task={task}
                category={getCategoryById(task.categoryId)}
                priorityColor={priorityColors[task.priority]}
                themeConfig={activeTheme}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onSelect={(t) => router.push(`/task/${t.id}`)}
                darkMode={darkMode}
                isLast={idx === pendingTasks.length - 1}
              />
            ))}

            {completedTasks.length > 0 && (
              <View className="mt-7">
                <View className="flex-row items-center justify-between mb-1">
                  <Text
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      darkMode ? "text-zinc-600" : "text-zinc-400"
                    }`}
                  >
                    Completadas ({completedTasks.length})
                  </Text>
                  <Pressable onPress={clearCompleted} hitSlop={8}>
                    <Text className="text-[11px] font-semibold text-rose-500">
                      Limpiar
                    </Text>
                  </Pressable>
                </View>
                {completedTasks.map((task, idx) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    category={getCategoryById(task.categoryId)}
                    priorityColor={priorityColors[task.priority]}
                    themeConfig={activeTheme}
                    onToggle={toggleTask}
                    onSelect={(t) => router.push(`/task/${t.id}`)}
                    darkMode={darkMode}
                    isLast={idx === completedTasks.length - 1}
                  />
                ))}
              </View>
            )}
          </View>
        )}
        </Animated.View>
        </ScrollView>
      </GestureDetector>

      {/* FABs: Dictado rápido + Crear */}
      <View className="absolute bottom-24 right-6 flex-row items-center gap-3">
        {activeTab !== "lists" && (
          <Pressable
            onPress={() => setIsVoiceModalOpen(true)}
            accessibilityLabel="Dictar tarea rápida"
            className={`w-12 h-12 rounded-2xl items-center justify-center shadow-lg active:scale-90 ${
              darkMode ? "bg-zinc-800" : "bg-white border border-zinc-200"
            }`}
          >
            <Mic size={20} color={darkMode ? "#F4F4F5" : "#18181B"} />
          </Pressable>
        )}

        <Pressable
          onPress={() =>
            activeTab === "lists"
              ? setIsCreateCategoryOpen(true)
              : setIsCreateOpen(true)
          }
          accessibilityLabel={
            activeTab === "lists" ? "Crear lista" : "Crear tarea"
          }
          style={{
            backgroundColor: activeTheme.accent,
            borderRadius: activeTheme.fabRadius,
          }}
          className="w-[52px] h-[52px] items-center justify-center shadow-lg active:scale-90"
        >
          <Plus
            size={24}
            strokeWidth={2.25}
            color={activeTheme.accentText}
          />
        </Pressable>
      </View>

      {/* TAB BAR NATIVO */}
      <View
        className={`flex-row items-center justify-around pt-2 pb-2 px-2 border-t ${
          darkMode
            ? "bg-[#0A0A0B] border-zinc-800/70"
            : "bg-[#FAFAFA] border-zinc-200/70"
        }`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              className={`flex-1 items-center justify-center py-1.5 rounded-xl mx-1 ${
                active
                  ? darkMode
                    ? "bg-zinc-800/80 opacity-100"
                    : "bg-zinc-200/75 opacity-100"
                  : "opacity-45"
              }`}
            >
              <View className="relative">
                <Icon
                  size={22}
                  strokeWidth={1.9}
                  color={darkMode ? "#F4F4F5" : "#18181B"}
                />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <View className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-blue-500 items-center justify-center">
                    <Text className="text-white text-[9px] font-bold">
                      {tab.badge}
                    </Text>
                  </View>
                )}
              </View>
              <Text className={`text-[10px] font-semibold mt-1 ${textClass}`}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <CreateTaskSheet
        visible={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onAdd={addTask}
        categories={categories}
        priorityColors={priorityColors}
        darkMode={darkMode}
      />

      <CreateCategorySheet
        visible={isCreateCategoryOpen}
        onClose={() => setIsCreateCategoryOpen(false)}
        onAdd={addCategory}
        darkMode={darkMode}
      />

      <CalendarModal
        visible={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        tasks={tasks}
        categories={categories}
        priorityColors={priorityColors}
        onSelectTask={(id) => router.push(`/task/${id}`)}
        darkMode={darkMode}
      />

      <SettingsModal
        visible={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        customTheme={customTheme}
        onSelectTheme={setTheme}
        onSaveCustomTheme={setCustomTheme}
        darkMode={darkMode}
      />

      <VoiceNoteModal
        visible={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSave={(notes, priority, audioUri) => {
          addTask({
            title: "Nota rápida",
            notes,
            priority,
            audioUri,
            section: activeTab === "upcoming" ? "upcoming" : "today",
          });
        }}
        darkMode={darkMode}
      />
    </SafeAreaView>
  );
}
