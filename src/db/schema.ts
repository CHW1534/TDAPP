import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  dot: text("dot").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  deviceId: text("device_id").notNull().default(""),
  updatedAt: integer("updated_at").notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  notes: text("notes").notNull().default(""),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  priority: text("priority", { enum: ["high", "medium", "low"] })
    .notNull()
    .default("low"),
  time: text("time").notNull().default(""),
  section: text("section", { enum: ["today", "upcoming"] })
    .notNull()
    .default("today"),
  categoryId: text("category_id").references(() => categories.id, {
    onDelete: "set null",
  }),
  imageUri: text("image_uri"),
  link: text("link"),
  audioUri: text("audio_uri"),
  dueAt: integer("due_at"),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  recurrence: text("recurrence", {
    enum: ["none", "daily", "weekly", "monthly"],
  })
    .notNull()
    .default("none"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  deletedAt: integer("deleted_at"),
  deviceId: text("device_id").notNull().default(""),
});

export const subtasks = sqliteTable("subtasks", {
  id: text("id").primaryKey(),
  taskId: text("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  done: integer("done", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  deviceId: text("device_id").notNull().default(""),
  updatedAt: integer("updated_at").notNull(),
});

export const syncQueue = sqliteTable("sync_queue", {
  id: text("id").primaryKey(),
  entity: text("entity", { enum: ["task", "subtask", "category"] }).notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action", { enum: ["upsert", "delete"] }).notNull(),
  payload: text("payload").notNull(),
  createdAt: integer("created_at").notNull(),
});

export type CategoryRow = typeof categories.$inferSelect;
export type TaskRow = typeof tasks.$inferSelect;
export type SubtaskRow = typeof subtasks.$inferSelect;
