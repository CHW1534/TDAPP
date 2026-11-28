import { create } from "zustand";
import { asc, desc, eq, isNull } from "drizzle-orm";
import * as Haptics from "expo-haptics";
import { db } from "@/src/db/client";
import { categories as categoriesTable, subtasks as subtasksTable, tasks as tasksTable } from "@/src/db/schema";
import {
  cancelTaskReminders,
  scheduleTaskReminders,
} from "@/src/services/notifications";
import { prefs } from "@/src/storage/mmkv";
import type {
  AppTab,
  Category,
  CreateTaskInput,
  Priority,
  PriorityColors,
  Recurrence,
  Task,
} from "@/src/types/task";
import {
  PRESET_THEMES,
  type AppThemeId,
  type ThemeConfig,
} from "@/src/types/theme";

interface TaskState {
  tasks: Task[];
  categories: Category[];
  priorityColors: PriorityColors;
  hydrated: boolean;
  darkMode: boolean;
  theme: AppThemeId;
  customTheme: ThemeConfig;
  activeTab: AppTab;
  selectedCategory: string;
  searchQuery: string;

  hydrate: () => Promise<void>;
  toggleDarkMode: () => void;
  setTheme: (theme: AppThemeId) => void;
  setCustomTheme: (config: ThemeConfig) => void;
  setActiveTab: (tab: AppTab) => void;
  setSelectedCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;
  setPriorityColor: (priority: Priority, color: string) => void;
  setCategoryColor: (categoryId: string, color: string) => void;
  addCategory: (name: string, dot: string) => void;
  updateCategory: (
    categoryId: string,
    patch: { name?: string; dot?: string }
  ) => void;
  deleteCategory: (categoryId: string) => void;

  toggleTask: (taskId: string) => void;
  togglePin: (taskId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addTask: (input: CreateTaskInput) => void;
  updateTask: (
    taskId: string,
    patch: {
      title?: string;
      notes?: string;
      imageUri?: string;
      link?: string;
      audioUri?: string;
      dueAt?: number;
      time?: string;
      recurrence?: Recurrence;
    }
  ) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteTask: (taskId: string) => void;
  clearCompleted: () => void;
}

const initialThemeId = prefs.getTheme();
const initialCustomTheme = prefs.getCustomTheme();

function resolveThemeDark(id: AppThemeId, custom: ThemeConfig): boolean {
  return id === "custom" ? custom.isDark : PRESET_THEMES[id].isDark;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  categories: [],
  priorityColors: prefs.getPriorityColors(),
  hydrated: false,
  darkMode: resolveThemeDark(initialThemeId, initialCustomTheme),
  theme: initialThemeId,
  customTheme: initialCustomTheme,
  activeTab: "today",
  selectedCategory: "all",
  searchQuery: "",

  hydrate: async () => {
    const [catRows, taskRows, subRows] = await Promise.all([
      db.select().from(categoriesTable).orderBy(asc(categoriesTable.sortOrder)),
      db
        .select()
        .from(tasksTable)
        .where(isNull(tasksTable.deletedAt))
        .orderBy(desc(tasksTable.createdAt)),
      db.select().from(subtasksTable).orderBy(asc(subtasksTable.sortOrder)),
    ]);

    const subsByTask = new Map<string, Task["subtasks"]>();
    for (const s of subRows) {
      const list = subsByTask.get(s.taskId) ?? [];
      list.push({ id: s.id, title: s.title, done: s.done });
      subsByTask.set(s.taskId, list);
    }

    set({
      categories: catRows.map((c) => ({ id: c.id, name: c.name, dot: c.dot })),
      tasks: taskRows.map((t) => ({
        id: t.id,
        title: t.title,
        notes: t.notes,
        completed: t.completed,
        priority: t.priority,
        time: t.time,
        section: t.section,
        categoryId: t.categoryId ?? "cat-1",
        imageUri: t.imageUri ?? undefined,
        link: t.link ?? undefined,
        audioUri: t.audioUri ?? undefined,
        dueAt: t.dueAt ?? undefined,
        pinned: t.pinned,
        recurrence: t.recurrence,
        subtasks: subsByTask.get(t.id) ?? [],
      })),
      hydrated: true,
    });
  },

  toggleDarkMode: () =>
    set((state) => {
      const nextTheme: AppThemeId = state.darkMode ? "apple" : "default";
      prefs.setTheme(nextTheme);
      prefs.setDarkMode(!state.darkMode);
      return { darkMode: !state.darkMode, theme: nextTheme };
    }),

  setTheme: (theme) => {
    Haptics.selectionAsync().catch(() => {});
    const isDark = resolveThemeDark(theme, get().customTheme);
    prefs.setTheme(theme);
    prefs.setDarkMode(isDark);
    set({ theme, darkMode: isDark });
  },

  setCustomTheme: (config) => {
    Haptics.selectionAsync().catch(() => {});
    prefs.setCustomTheme(config);
    prefs.setTheme("custom");
    prefs.setDarkMode(config.isDark);
    set({ customTheme: config, theme: "custom", darkMode: config.isDark });
  },

  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setPriorityColor: (priority, color) => {
    Haptics.selectionAsync().catch(() => {});
    set((state) => {
      const next = { ...state.priorityColors, [priority]: color };
      prefs.setPriorityColors(next);
      return { priorityColors: next };
    });
  },

  setCategoryColor: (categoryId, color) => {
    Haptics.selectionAsync().catch(() => {});
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId ? { ...c, dot: color } : c
      ),
    }));
    db.update(categoriesTable)
      .set({ dot: color, updatedAt: Date.now() })
      .where(eq(categoriesTable.id, categoryId))
      .catch(() => {});
  },

  addCategory: (name, dot) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    const now = Date.now();
    const newCat: Category = { id: `cat-${now}`, name: trimmed, dot };
    const sortOrder = get().categories.length;

    set((state) => ({ categories: [...state.categories, newCat] }));

    db.insert(categoriesTable)
      .values({
        id: newCat.id,
        name: newCat.name,
        dot,
        sortOrder,
        deviceId: prefs.getDeviceId(),
        updatedAt: now,
      })
      .catch(() => {});
  },

  updateCategory: (categoryId, patch) => {
    const now = Date.now();
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              name: patch.name !== undefined ? patch.name : c.name,
              dot: patch.dot !== undefined ? patch.dot : c.dot,
            }
          : c
      ),
    }));
    db.update(categoriesTable)
      .set({ ...patch, updatedAt: now })
      .where(eq(categoriesTable.id, categoryId))
      .catch(() => {});
  },

  deleteCategory: (categoryId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    set((state) => ({
      categories: state.categories.filter((c) => c.id !== categoryId),
      selectedCategory:
        state.selectedCategory === categoryId ? "all" : state.selectedCategory,
    }));
    db.delete(categoriesTable)
      .where(eq(categoriesTable.id, categoryId))
      .catch(() => {});
  },

  toggleTask: (taskId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const target = get().tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextCompleted = !target.completed;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: nextCompleted } : t
      ),
    }));

    if (nextCompleted) {
      cancelTaskReminders(taskId).catch(() => {});
      if (target.recurrence && target.recurrence !== "none") {
        const base = target.dueAt ?? Date.now();
        const nextDate = new Date(base);
        if (target.recurrence === "daily") nextDate.setDate(nextDate.getDate() + 1);
        if (target.recurrence === "weekly") nextDate.setDate(nextDate.getDate() + 7);
        if (target.recurrence === "monthly") nextDate.setMonth(nextDate.getMonth() + 1);
        get().addTask({
          title: target.title,
          notes: target.notes,
          priority: target.priority,
          section: "upcoming",
          categoryId: target.categoryId,
          dueAt: nextDate.getTime(),
          recurrence: target.recurrence,
        });
      }
    } else {
      scheduleTaskReminders({ ...target, completed: false }).catch(() => {});
    }

    db.update(tasksTable)
      .set({ completed: nextCompleted, updatedAt: Date.now() })
      .where(eq(tasksTable.id, taskId))
      .catch(() => {});
  },

  togglePin: (taskId) => {
    Haptics.selectionAsync().catch(() => {});
    const target = get().tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextPinned = !target.pinned;
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, pinned: nextPinned } : t
      ),
    }));
    db.update(tasksTable)
      .set({ pinned: nextPinned, updatedAt: Date.now() })
      .where(eq(tasksTable.id, taskId))
      .catch(() => {});
  },

  toggleSubtask: (taskId, subtaskId) => {
    Haptics.selectionAsync().catch(() => {});
    const task = get().tasks.find((t) => t.id === taskId);
    const sub = task?.subtasks.find((s) => s.id === subtaskId);
    if (!sub) return;
    const nextDone = !sub.done;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id !== taskId
          ? t
          : {
              ...t,
              subtasks: t.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, done: nextDone } : s
              ),
            }
      ),
    }));

    db.update(subtasksTable)
      .set({ done: nextDone, updatedAt: Date.now() })
      .where(eq(subtasksTable.id, subtaskId))
      .catch(() => {});
  },

  addTask: (input) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    const now = Date.now();
    const newTask: Task = {
      id: `task-${now}`,
      title: input.title.trim(),
      notes: input.notes?.trim() || "",
      completed: false,
      priority: input.priority || "low",
      time: input.section === "upcoming" ? "Próx." : "Hoy",
      section: input.section || "today",
      categoryId: input.categoryId || "cat-1",
      imageUri: input.imageUri,
      link: input.link?.trim() || undefined,
      audioUri: input.audioUri,
      dueAt: input.dueAt,
      pinned: input.pinned ?? false,
      recurrence: input.recurrence ?? "none",
      subtasks: [],
    };

    set((state) => ({ tasks: [newTask, ...state.tasks] }));

    if (newTask.dueAt) {
      scheduleTaskReminders(newTask).catch(() => {});
    }

    db.insert(tasksTable)
      .values({
        id: newTask.id,
        title: newTask.title,
        notes: newTask.notes,
        completed: newTask.completed,
        priority: newTask.priority,
        time: newTask.time,
        section: newTask.section,
        categoryId: newTask.categoryId,
        imageUri: newTask.imageUri ?? null,
        link: newTask.link ?? null,
        audioUri: newTask.audioUri ?? null,
        dueAt: newTask.dueAt ?? null,
        pinned: newTask.pinned ?? false,
        recurrence: newTask.recurrence ?? "none",
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        deviceId: prefs.getDeviceId(),
      })
      .catch(() => {});
  },

  updateTask: (taskId, patch) => {
    const now = Date.now();
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              title: patch.title !== undefined ? patch.title : t.title,
              notes: patch.notes !== undefined ? patch.notes : t.notes,
              imageUri:
                patch.imageUri !== undefined ? patch.imageUri : t.imageUri,
              link: patch.link !== undefined ? patch.link : t.link,
              audioUri:
                patch.audioUri !== undefined ? patch.audioUri : t.audioUri,
              dueAt: patch.dueAt !== undefined ? patch.dueAt : t.dueAt,
              time: patch.time !== undefined ? patch.time : t.time,
              recurrence:
                patch.recurrence !== undefined ? patch.recurrence : t.recurrence,
            }
          : t
      ),
    }));

    if (patch.dueAt !== undefined) {
      const updated = get().tasks.find((t) => t.id === taskId);
      if (updated) scheduleTaskReminders(updated).catch(() => {});
    }

    db.update(tasksTable)
      .set({ ...patch, updatedAt: now })
      .where(eq(tasksTable.id, taskId))
      .catch(() => {});
  },

  addSubtask: (taskId, title) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    Haptics.selectionAsync().catch(() => {});
    const now = Date.now();
    const newSub = { id: `sub-${now}`, title: trimmed, done: false };
    const existingCount =
      get().tasks.find((t) => t.id === taskId)?.subtasks.length ?? 0;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, subtasks: [...t.subtasks, newSub] } : t
      ),
    }));

    db.insert(subtasksTable)
      .values({
        id: newSub.id,
        taskId,
        title: newSub.title,
        done: false,
        sortOrder: existingCount,
        updatedAt: now,
      })
      .catch(() => {});
  },

  deleteTask: (taskId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    cancelTaskReminders(taskId).catch(() => {});
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== taskId),
    }));

    db.update(tasksTable)
      .set({ deletedAt: Date.now(), updatedAt: Date.now() })
      .where(eq(tasksTable.id, taskId))
      .catch(() => {});
  },

  clearCompleted: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const now = Date.now();
    set((state) => ({
      tasks: state.tasks.filter((t) => !t.completed),
    }));

    db.update(tasksTable)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(tasksTable.completed, true))
      .catch(() => {});
  },
}));
