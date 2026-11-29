import "../global.css";
import React, { useEffect } from "react";
import { StatusBar } from "react-native";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { registerWidgetTaskHandler } from "react-native-android-widget";
import { initDatabase } from "@/src/db/seed";
import { useTaskStore } from "@/src/store/useTaskStore";
import { widgetTaskHandler } from "@/src/widgets/widgetTaskHandler";

registerWidgetTaskHandler(widgetTaskHandler);

export default function RootLayout() {
  const darkMode = useTaskStore((s) => s.darkMode);
  const hydrate = useTaskStore((s) => s.hydrate);

  useEffect(() => {
    initDatabase()
      .then(() => hydrate())
      .catch((err) => console.error("DB init error:", err));
  }, [hydrate]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
