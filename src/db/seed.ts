import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "../../drizzle/migrations";
import { db } from "./client";
import { categories, subtasks, tasks } from "./schema";

const SEED_CATEGORIES = [
  { id: "cat-1", name: "Diseño", dot: "#3B82F6", sortOrder: 0 },
  { id: "cat-2", name: "Ingeniería", dot: "#10B981", sortOrder: 1 },
  { id: "cat-3", name: "Personal", dot: "#F59E0B", sortOrder: 2 },
  { id: "cat-4", name: "Finanzas", dot: "#EC4899", sortOrder: 3 },
];

const SEED_TASKS = [
  {
    id: "task-1",
    title: "Refinar curvas spring y gestos de deslizamiento",
    notes:
      "Ajustar damping a 18 y stiffness a 220 en Reanimated para el swipe-to-complete.",
    completed: false,
    priority: "high" as const,
    time: "11:30",
    section: "today" as const,
    categoryId: "cat-1",
    subtasks: [
      { id: "sub-1", title: "Auditar contraste en modo oscuro OLED", done: true },
      { id: "sub-2", title: "Validar zonas táctiles mínimas de 44pt", done: false },
    ],
  },
  {
    id: "task-2",
    title: "Arquitectura de custom hooks y capa de persistencia",
    notes:
      "Desacoplar useTasks de la vista utilizando almacenamiento local rápido.",
    completed: true,
    priority: "medium" as const,
    time: "09:00",
    section: "today" as const,
    categoryId: "cat-2",
    subtasks: [],
  },
  {
    id: "task-3",
    title: "Entrenamiento de fuerza y movilidad",
    notes: "45 minutos en ayunas.",
    completed: false,
    priority: "low" as const,
    time: "18:00",
    section: "today" as const,
    categoryId: "cat-3",
    subtasks: [],
  },
  {
    id: "task-4",
    title: "Auditoría de infraestructura y costos cloud",
    notes: "Revisar instancias activas antes del cierre de facturación.",
    completed: false,
    priority: "medium" as const,
    time: "Mañana",
    section: "upcoming" as const,
    categoryId: "cat-4",
    subtasks: [],
  },
  {
    id: "task-5",
    title: "Implementar optimistic updates en sincronización",
    notes:
      "Garantizar 0ms de latencia percibida al marcar tareas sin conexión.",
    completed: false,
    priority: "high" as const,
    time: "Lun, 30",
    section: "upcoming" as const,
    categoryId: "cat-2",
    subtasks: [
      { id: "sub-3", title: "Cola de mutaciones offline", done: false },
      {
        id: "sub-4",
        title: "Reconciliación de conflictos por timestamp",
        done: false,
      },
    ],
  },
];

export async function initDatabase(): Promise<void> {
  await migrate(db, migrations);

  const existing = await db.select().from(categories).limit(1);
  if (existing.length > 0) return;

  const now = Date.now();

  await db.insert(categories).values(
    SEED_CATEGORIES.map((c) => ({
      ...c,
      updatedAt: now,
    }))
  );

  if (!__DEV__) return;

  for (const t of SEED_TASKS) {
    await db.insert(tasks).values({
      id: t.id,
      title: t.title,
      notes: t.notes,
      completed: t.completed,
      priority: t.priority,
      time: t.time,
      section: t.section,
      categoryId: t.categoryId,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });

    if (t.subtasks.length > 0) {
      await db.insert(subtasks).values(
        t.subtasks.map((s, idx) => ({
          id: s.id,
          taskId: t.id,
          title: s.title,
          done: s.done,
          sortOrder: idx,
          updatedAt: now,
        }))
      );
    }
  }
}
