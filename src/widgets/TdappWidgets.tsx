import React from "react";
import { FlexWidget, SvgWidget, TextWidget } from "react-native-android-widget";
import type { Category, Task } from "@/src/types/task";
import { PRESET_THEMES, type ThemeConfig } from "@/src/types/theme";

interface WidgetDataProps {
  tasks: Task[];
  categories: Category[];
  selectedCategory?: string;
  theme?: ThemeConfig;
}

export function EnfoqueHoyWidget({
  tasks,
  categories,
  selectedCategory = "all",
  theme = PRESET_THEMES.obsidian,
}: WidgetDataProps) {
  const activeCat =
    selectedCategory !== "all"
      ? categories.find((c) => c.id === selectedCategory)
      : undefined;

  const todayTasks = tasks.filter(
    (t) =>
      t.section === "today" &&
      (selectedCategory === "all" || t.categoryId === selectedCategory)
  );
  const doneToday = todayTasks.filter((t) => t.completed).length;
  const pendingToday = todayTasks.filter((t) => !t.completed).slice(0, 2);
  const pct = todayTasks.length
    ? Math.round((doneToday / todayTasks.length) * 100)
    : 0;

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "tdapp://?voice=1" }}
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: theme.cardBg as `#${string}`,
        borderRadius: 22,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.cardBorderColor as `#${string}`,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <FlexWidget
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          width: "match_parent",
        }}
      >
        <FlexWidget style={{ flexDirection: "column" }}>
          <TextWidget
            text={`ENFOQUE · ${(activeCat?.name ?? "HOY").toUpperCase()}`}
            style={{
              fontSize: 10,
              fontWeight: "700",
              color: theme.textSecondary as `#${string}`,
            }}
          />
          <FlexWidget
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 2,
            }}
          >
            <TextWidget
              text={`${doneToday}/${todayTasks.length}`}
              style={{
                fontSize: 20,
                fontWeight: "800",
                color: theme.textPrimary as `#${string}`,
              }}
            />
            <TextWidget
              text={`  hechas (${pct}%)`}
              style={{
                fontSize: 12,
                color: theme.textSecondary as `#${string}`,
              }}
            />
          </FlexWidget>
        </FlexWidget>

        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: "tdapp://?create=1" }}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: theme.accent as `#${string}`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TextWidget
            text="+"
            style={{
              fontSize: 20,
              fontWeight: "700",
              color: theme.accentText as `#${string}`,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      {/* Barra de progreso */}
      <FlexWidget
        style={{
          width: "match_parent",
          height: 6,
          borderRadius: 3,
          backgroundColor: theme.isDark ? "#27272A" : "#E5E5EA",
          flexDirection: "row",
          marginTop: 10,
          marginBottom: 10,
        }}
      >
        <FlexWidget
          style={{
            width: Math.max(12, Math.round((pct / 100) * 260)),
            height: 6,
            borderRadius: 3,
            backgroundColor: theme.accent as `#${string}`,
          }}
        />
      </FlexWidget>

      {/* Siguientes tareas interactivas */}
      <FlexWidget style={{ flexDirection: "column", width: "match_parent" }}>
        {pendingToday.length > 0 ? (
          pendingToday.map((t, idx) => (
            <FlexWidget
              key={t.id}
              clickAction="TOGGLE_TASK"
              clickActionData={{ taskId: t.id }}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: theme.isDark ? "#17171A" : "#F2F2F7",
                borderRadius: 12,
                padding: 10,
                marginTop: idx > 0 ? 6 : 0,
                width: "match_parent",
              }}
            >
              <FlexWidget
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  flex: 1,
                }}
              >
                <FlexWidget
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: theme.checkboxRadius,
                    borderWidth: 2,
                    borderColor:
                      t.priority === "high"
                        ? "#EF4444"
                        : (theme.textSecondary as `#${string}`),
                    marginRight: 10,
                  }}
                />
                <TextWidget
                  text={t.title}
                  maxLines={1}
                  style={{
                    fontSize: 12,
                    fontWeight: "600",
                    color: theme.textPrimary as `#${string}`,
                  }}
                />
              </FlexWidget>
              <TextWidget
                text={t.time || "Hoy"}
                style={{
                  fontSize: 10,
                  color: theme.textSecondary as `#${string}`,
                  marginLeft: 8,
                }}
              />
            </FlexWidget>
          ))
        ) : (
          <TextWidget
            text="Todo completado en esta vista"
            style={{
              fontSize: 12,
              color: theme.textSecondary as `#${string}`,
            }}
          />
        )}
      </FlexWidget>
    </FlexWidget>
  );
}

export function NotaRapidaWidget({
  tasks,
  theme = PRESET_THEMES.obsidian,
}: WidgetDataProps) {
  const quickPending = tasks.filter(
    (t) => t.title === "Nota rápida" && !t.completed
  ).length;

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "tdapp://?voice=1" }}
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: theme.cardBg as `#${string}`,
        borderRadius: 22,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.cardBorderColor as `#${string}`,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <FlexWidget
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          width: "match_parent",
        }}
      >
        <FlexWidget
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.accent as `#${string}`,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SvgWidget
            svg={`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${theme.accentText}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`}
            style={{ width: 20, height: 20 }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            backgroundColor: theme.isDark ? "#27272A" : "#E5E5EA",
            borderRadius: 12,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text={`${quickPending}`}
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: theme.textPrimary as `#${string}`,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget style={{ flexDirection: "column" }}>
        <TextWidget
          text="Nota rápida"
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: theme.textPrimary as `#${string}`,
          }}
        />
        <TextWidget
          text="Toque para capturar"
          style={{
            fontSize: 11,
            color: theme.textSecondary as `#${string}`,
            marginTop: 2,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}

export function ProximosWidget({
  tasks,
  categories,
  theme = PRESET_THEMES.obsidian,
}: WidgetDataProps) {
  const upcoming = tasks
    .filter((t) => t.section === "upcoming" && !t.completed)
    .slice(0, 2);

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "tdapp://?voice=1" }}
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: theme.cardBg as `#${string}`,
        borderRadius: 22,
        padding: 16,
        borderWidth: 1,
        borderColor: theme.cardBorderColor as `#${string}`,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <FlexWidget
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          width: "match_parent",
        }}
      >
        <TextWidget
          text="PRÓXIMOS"
          style={{
            fontSize: 10,
            fontWeight: "700",
            color: theme.textSecondary as `#${string}`,
          }}
        />
        <TextWidget
          text={`${upcoming.length}`}
          style={{
            fontSize: 12,
            fontWeight: "800",
            color: theme.textPrimary as `#${string}`,
          }}
        />
      </FlexWidget>

      <FlexWidget style={{ flexDirection: "column", width: "match_parent" }}>
        {upcoming.map((t, idx) => {
          const cat = categories.find((c) => c.id === t.categoryId);
          return (
            <FlexWidget
              key={t.id}
              clickAction="OPEN_URI"
              clickActionData={{ uri: `tdapp://task/${t.id}` }}
              style={{ flexDirection: "column", marginTop: idx > 0 ? 8 : 0 }}
            >
              <FlexWidget
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <FlexWidget
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: (cat?.dot ?? "#3B82F6") as `#${string}`,
                    marginRight: 6,
                  }}
                />
                <TextWidget
                  text={t.title}
                  maxLines={1}
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: theme.textPrimary as `#${string}`,
                  }}
                />
              </FlexWidget>
              <TextWidget
                text={t.time || "Próx."}
                style={{
                  fontSize: 10,
                  color: theme.textSecondary as `#${string}`,
                  marginLeft: 12,
                }}
              />
            </FlexWidget>
          );
        })}
      </FlexWidget>
    </FlexWidget>
  );
}

export function ResumenListasWidget({
  tasks,
  categories,
  selectedCategory = "all",
  theme = PRESET_THEMES.obsidian,
}: WidgetDataProps) {
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "tdapp://?voice=1" }}
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: theme.cardBg as `#${string}`,
        borderRadius: 22,
        padding: 12,
        borderWidth: 1,
        borderColor: theme.cardBorderColor as `#${string}`,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {categories.slice(0, 4).map((cat) => {
        const count = tasks.filter(
          (t) =>
            t.categoryId === cat.id &&
            !t.completed &&
            t.section === "today"
        ).length;
        const isSelected = selectedCategory === cat.id;
        return (
          <FlexWidget
            key={cat.id}
            clickAction="FILTER_CATEGORY"
            clickActionData={{ categoryId: cat.id }}
            style={{
              flexDirection: "column",
              backgroundColor: theme.isDark ? "#17171A" : "#F2F2F7",
              borderRadius: 12,
              padding: 8,
              width: 72,
              borderWidth: isSelected ? 1.5 : 0,
              borderColor: (isSelected ? cat.dot : "#00000000") as `#${string}`,
            }}
          >
            <FlexWidget style={{ flexDirection: "row", alignItems: "center" }}>
              <FlexWidget
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: cat.dot as `#${string}`,
                  marginRight: 6,
                }}
              />
              <TextWidget
                text={`${count}`}
                style={{
                  fontSize: 13,
                  fontWeight: "800",
                  color: theme.textPrimary as `#${string}`,
                }}
              />
            </FlexWidget>
            <TextWidget
              text={cat.name}
              maxLines={1}
              style={{
                fontSize: 10,
                color: theme.textSecondary as `#${string}`,
                marginTop: 3,
              }}
            />
          </FlexWidget>
        );
      })}
    </FlexWidget>
  );
}
