import React from "react";
import type { WidgetTaskHandlerProps } from "react-native-android-widget";
import { initDatabase } from "@/src/db/seed";
import { useTaskStore } from "@/src/store/useTaskStore";
import { PRESET_THEMES } from "@/src/types/theme";
import {
  EnfoqueHoyWidget,
  NotaRapidaWidget,
  ProximosWidget,
  ResumenListasWidget,
} from "./TdappWidgets";

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  let store = useTaskStore.getState();
  if (!store.hydrated) {
    await initDatabase();
    await store.hydrate();
    store = useTaskStore.getState();
  }

  if (props.widgetAction === "WIDGET_CLICK") {
    const data = props.clickActionData as
      | { taskId?: string; categoryId?: string }
      | undefined;

    if (props.clickAction === "TOGGLE_TASK" && data?.taskId) {
      store.toggleTask(data.taskId);
    } else if (props.clickAction === "ADD_QUICK_TASK") {
      const catId =
        store.selectedCategory !== "all"
          ? store.selectedCategory
          : (store.categories[0]?.id ?? "cat-1");
      store.addTask({
        title: "Tarea rápida",
        section: "today",
        categoryId: catId,
      });
    } else if (props.clickAction === "FILTER_CATEGORY" && data?.categoryId) {
      const next =
        store.selectedCategory === data.categoryId ? "all" : data.categoryId;
      store.setSelectedCategory(next);
    }
  }

  const { tasks, categories, selectedCategory, theme, customTheme } =
    useTaskStore.getState();
  const activeTheme =
    theme === "custom" ? customTheme : PRESET_THEMES[theme];

  const commonProps = {
    tasks,
    categories,
    selectedCategory,
    theme: activeTheme,
  };

  switch (props.widgetInfo.widgetName) {
    case "EnfoqueHoy":
      props.renderWidget(<EnfoqueHoyWidget {...commonProps} />);
      break;
    case "NotaRapida":
      props.renderWidget(<NotaRapidaWidget {...commonProps} />);
      break;
    case "Proximos":
      props.renderWidget(<ProximosWidget {...commonProps} />);
      break;
    case "ResumenListas":
      props.renderWidget(<ResumenListasWidget {...commonProps} />);
      break;
    default:
      break;
  }
}
