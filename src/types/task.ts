export type Priority = "high" | "medium" | "low";
export type TaskSection = "today" | "upcoming";
export type AppTab = "today" | "quick" | "upcoming" | "lists";
export type Recurrence = "none" | "daily" | "weekly" | "monthly";
export type AppTheme = "oled" | "light" | "midnight" | "paper";

export const THEMES: Record<
  AppTheme,
  { label: string; bg: string; isDark: boolean }
> = {
  oled: { label: "OLED Oscuro", bg: "#0A0A0B", isDark: true },
  light: { label: "Claro Editorial", bg: "#FAFAFA", isDark: false },
  midnight: { label: "Midnight Azul", bg: "#090D16", isDark: true },
  paper: { label: "Warm Paper", bg: "#F6F3EC", isDark: false },
};

export type PriorityColors = Record<Priority, string>;

export const COLOR_PALETTE = [
  "#3B82F6", // Azul
  "#10B981", // Esmeralda
  "#F59E0B", // Ámbar
  "#EC4899", // Rosa
  "#8B5CF6", // Violeta
  "#F43F5E", // Coral
  "#06B6D4", // Cian
  "#84CC16", // Lima
];

export interface Category {
  id: string;
  name: string;
  dot: string;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: Priority;
  time: string;
  section: TaskSection;
  categoryId: string;
  imageUri?: string;
  link?: string;
  audioUri?: string;
  dueAt?: number;
  pinned?: boolean;
  recurrence?: Recurrence;
  subtasks: Subtask[];
}

export interface CreateTaskInput {
  title: string;
  notes?: string;
  priority?: Priority;
  section?: TaskSection;
  categoryId?: string;
  imageUri?: string;
  link?: string;
  audioUri?: string;
  dueAt?: number;
  pinned?: boolean;
  recurrence?: Recurrence;
}
